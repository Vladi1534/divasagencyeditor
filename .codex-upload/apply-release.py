import hashlib,json,subprocess,sys,gzip,base64,tempfile
from pathlib import Path
folder=Path(__file__).resolve().parent
manifest=json.loads((folder/'manifest.json').read_text())
repo=Path(sys.argv[1]).resolve()
def git(*args):return subprocess.check_output(['git',*args],cwd=repo,text=True).strip()
assert git('rev-parse','HEAD')==manifest['parent'],'Base changed'
assert git('ls-remote','origin','refs/heads/main').split()[0]==manifest['parent'],'Main changed'
if sys.argv[2]=='prepare':
 assert not git('status','--porcelain'),'Checkout is not clean'
 temp=tempfile.NamedTemporaryFile(suffix='.patch');temp.write(gzip.decompress(base64.b64decode((folder/'patch.gz.b64').read_bytes())));temp.flush();patch=Path(temp.name)
 assert hashlib.sha256(patch.read_bytes()).hexdigest()==manifest['patch_sha256'],'Patch digest mismatch'
 git('apply','--check','--unidiff-zero',str(patch))
 git('apply','--index','--unidiff-zero',str(patch))
assert git('write-tree')==manifest['tree'],'Release tree mismatch'
git('diff','--cached','--check')
if sys.argv[2]=='finish':
 result=json.loads((repo/'test-output/templates-v46/results.json').read_text())
 assert result['passed']>=40 and not result['errors'],'Template QA failed'
 assert 'PASS runtime files match sources' in (repo/'test-output/delivery-v46.log').read_text(),'Delivery QA failed'
 studio=json.loads((repo/'test-output/studio-v47/results.json').read_text())
 assert studio['passed']>=25 and not studio['errors'],'Studio QA failed'
 assert not git('diff','--name-only'),'Unexpected test edits'
 git('-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com','commit','-m',manifest['message'])
 git('push','origin','HEAD:refs/heads/'+manifest['ready_branch'])
 print('READY',git('rev-parse','HEAD'))
