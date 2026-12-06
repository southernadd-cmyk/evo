import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ATLAS,sprite,reproduction} from '../science/micro-art.mjs';
test('every fictional class has an attributed source and distinct artwork',()=>{
 assert.deepEqual(Object.keys(ATLAS),['S','H','X']);
 for(const [cls,a] of Object.entries(ATLAS)){
 assert.ok(a.credit&&a.licence.includes('Public domain')&&a.description);
 for(const url of [a.page,a.image,a.processSource])assert.equal(new URL(url).protocol,'https:');
 assert.ok(sprite(cls,0,'one').includes('data-art="'+cls+'"'));
 assert.notEqual(sprite(cls,0,'one'),sprite(cls,1,'one'));
 assert.notEqual(sprite(cls,0,'one'),sprite(cls,0,'two'));
 assert.ok(reproduction(cls).includes('role="img"'));
 }
 assert.equal(new Set(Object.keys(ATLAS).map(cls=>reproduction(cls))).size,3);
 assert.throws(()=>sprite('invalid'),RangeError);
});
test('art identifiers are sanitised and repeated render is deterministic',()=>{
 const a=sprite('S',0,'<script>');assert.ok(!a.includes('<script>'));assert.equal(a,sprite('S',0,'<script>'));
});

test('illustrated fallback uses ink contours and clipped artistic marks',()=>{for(const cls of Object.keys(ATLAS)){const s=sprite(cls,0,'ink');assert.ok(s.includes('data-art-mode="illustrated-ink"'));assert.ok(s.includes('clipPath'));assert.ok(!s.includes('radialGradient'));}});
