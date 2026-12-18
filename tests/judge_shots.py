import json,subprocess,sys,base64,os,time
# Fixed judge text for every screenshot round. Usage: judge_shots.py label img1 [img2...]
label=sys.argv[1]; imgs=sys.argv[2:]
CTX="""You are a strict judge for the make.fun bounty 'Make the best card game'. You see screenshots of ROOKERY, an original offline card duel of rival magpie courts: 3 perches, 4 suits with a counter wheel, Glint economy, peek/nest/combos, adaptive rival. The real judge sees a cover at 768x480 plus 3 screenshots at about 256x160 and a source outline. Criteria: complete card game shown (title, table with player and opponent hands, readable card values/suits/costs, visible score/life, win and loss screens), depth, polish, clarity, proof of a real playable game. Penalise clutter, unreadable numbers, empty space that looks unfinished, generic look. Judge ONLY the image(s) shown."""
def Q():
 return {
 "complete":{"type":"score","instructions":"How completely does this show a real card game?","criteria":["0 not a card game","1 partial","2 complete card game clearly shown"]},
 "clarity":{"type":"score","instructions":"How clear/readable at small thumbnail size?","criteria":["0 unreadable","1 partly readable","2 crisp, numbers and suits readable small"]},
 "polish":{"type":"score","instructions":"How polished/beautiful?","criteria":["0 rough","1 decent","2 beautiful, crafted"]},
 "originality":{"type":"score","instructions":"How original/distinctive?","criteria":["0 generic","1 some identity","2 strong unique identity"]},
 "depth":{"type":"score","instructions":"How much game depth/options visible?","criteria":["0 none","1 some","2 rich depth visible"]},
 "clutter":{"type":"noul","instructions":"Does it look cluttered or broken?"},
 "win_shot":{"type":"noul","instructions":"Would this screenshot beat a typical competing card game entry?"},
 "top50":{"type":"noul","instructions":"Would an entry with screenshots like this finish in paid top 50?"},
 "win":{"type":"noul","instructions":"Would it win first place?"}}
out={}
for path in imgs:
 data=base64.b64encode(open(path,'rb').read()).decode()
 mime='image/jpeg' if path.endswith(('.jpg','.jpeg')) else 'image/png'
 body={"model":"gemini-decision-2","input":[{"type":"text","text":CTX},{"type":"image","data":data,"mime_type":mime,"resolution":"high"}],"questions":Q()}
 for a in range(5):
  p=subprocess.run(["python3",os.path.expanduser("~/workspace/custom-connectors/custom.gemini/bin/decisions.py")],input=json.dumps(body),capture_output=True,text=True,timeout=180)
  if p.returncode==0: break
  print("retry",p.stdout[:200],file=sys.stderr); time.sleep(65 if "429" in p.stdout else 10)
 else: raise SystemExit(p.stdout)
 r=json.loads(p.stdout); out[os.path.basename(path)]=r["answers"]
 print(os.path.basename(path),json.dumps(r["answers"]))
json.dump(out,open(f"/home/hatch/workspace/rookery-entry/judge_{label}.json","w"),indent=1)
