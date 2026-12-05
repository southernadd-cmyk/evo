"""Extract selected local-space anatomy from the supplied Animal Kit glTF ZIP.
Standard library only. Usage: python prepare_anatomy.py archive.zip output_dir
"""
import argparse
import json
import struct
import zipfile
from pathlib import Path

SOURCE = 'https://sketchfab.com/3d-models/animal-kit-10-cc0-ef03a5b686cc46189218b52cd63ade18'
# Node IDs and names are checked to prevent exporting the wrong archive revision.
PARTS = [('eye', 9, 'Object_9', True), ('claws', 25, 'Object_25', False),
         ('antenna', 107, 'Object_107', False), ('leg', 111, 'Object_111', False),
         ('wing', 123, 'Object_123', False)]


def read_accessor(g, binary, index):
    a = g['accessors'][index]
    v = g['bufferViews'][a['bufferView']]
    fmt = {5123: 'H', 5125: 'I', 5126: 'f'}[a['componentType']]
    size = {'SCALAR': 1, 'VEC3': 3}[a['type']]
    row = struct.Struct('<' + fmt * size)
    offset = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = v.get('byteStride', row.size)
    assert v['buffer'] == 0 and 'sparse' not in a
    return [row.unpack_from(binary, offset + i * stride) for i in range(a['count'])]


def export_part(g, binary, name, node_id, expected, center, out):
    node = g['nodes'][node_id]
    assert node['name'] == expected
    mesh = g['meshes'][node['mesh']]
    assert len(mesh['primitives']) == 1
    p = mesh['primitives'][0]
    assert p.get('mode', 4) == 4
    pos = read_accessor(g, binary, p['attributes']['POSITION'])
    norm = read_accessor(g, binary, p['attributes']['NORMAL'])
    idx = [v[0] for v in read_accessor(g, binary, p['indices'])]
    lo = [min(v[k] for v in pos) for k in range(3)]
    hi = [max(v[k] for v in pos) for k in range(3)]
    span = max(b-a for a,b in zip(lo,hi))
    origin = [(a+b)/2 for a,b in zip(lo,hi)] if center else [0,0,0]
    pos = [tuple((v[k]-origin[k])/span for k in range(3)) for v in pos]
    assert len(pos) == len(norm) and len(idx)%3 == 0 and max(idx) < len(pos) < 65536
    data = bytearray(); views=[]; accessors=[]
    def add(values, fmt, component, kind, target, bounds=False):
        while len(data)%4: data.append(0)
        start=len(data)
        for v in values: data.extend(struct.pack('<'+fmt,*v))
        views.append({'buffer':0,'byteOffset':start,'byteLength':len(data)-start,'target':target})
        a={'bufferView':len(views)-1,'componentType':component,'count':len(values),'type':kind}
        if bounds:
            a['min']=[min(v[k] for v in values) for k in range(len(values[0]))]
            a['max']=[max(v[k] for v in values) for k in range(len(values[0]))]
        accessors.append(a)
        return len(accessors)-1
    attrs={'POSITION':add(pos,'fff',5126,'VEC3',34962,True), 'NORMAL':add(norm,'fff',5126,'VEC3',34962)}
    indices=add([(i,) for i in idx],'H',5123,'SCALAR',34963)
    while len(data)%4: data.append(0)
    doc={'asset':{'version':'2.0','generator':'EVO anatomy extractor'},'scene':0,'scenes':[{'nodes':[0]}],
         'nodes':[{'name':name,'mesh':0}],'meshes':[{'primitives':[{'attributes':attrs,'indices':indices,'material':0}]}],
         'materials':[{'name':'neutral','pbrMetallicRoughness':{'baseColorFactor':[0.65,0.65,0.65,1],'metallicFactor':0,'roughnessFactor':0.7},'doubleSided':True}],
         'buffers':[{'byteLength':len(data)}],'bufferViews':views,'accessors':accessors}
    j=json.dumps(doc,separators=(',',':')).encode(); j+=b' '*((-len(j))%4)
    glb=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(data))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(data),b'BIN\0')+data
    path=out/(name+'.glb'); path.write_bytes(glb)
    return {'file':path.name,'source_node':node_id,'source_mesh':node['mesh'],'triangles':len(idx)//3,'vertices':len(pos),'bytes':len(glb),'pivot':'bounds centre' if center else 'source local origin','bounds':[accessors[0]['min'],accessors[0]['max']],'socket_review':'pending visual inspection'}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive',type=Path); parser.add_argument('output',type=Path)
    args=parser.parse_args(); args.output.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(args.archive) as z:
        g=json.loads(z.read('scene.gltf')); binary=z.read('scene.bin'); licence=z.read('license.txt').decode('utf-8')
    assert 'CC-BY-4.0' in licence and 'britdawgmasterfunk' in licence
    assert len(g['meshes'])==73 and len(g['nodes'])==126
    assets=[export_part(g,binary,*part,args.output) for part in PARTS]
    (args.output/'LICENSE.txt').write_text(licence,encoding='utf-8')
    (args.output/'manifest.json').write_text(json.dumps({'source':SOURCE,'author':'britdawgmasterfunk','licence':'CC-BY-4.0','changes':'Extract local meshes; normalise longest extent to 1; neutral material; remove UVs; retain original triangle topology. No decimation.','assets':assets},indent=2)+'\n',encoding='utf-8')
    print(json.dumps(assets,indent=2))


if __name__=='__main__': main()
