import json,re,subprocess
N='/tmp/claude-0/-home-user-javascript/4d234fd1-ff5b-55e7-a4f3-4b9474fdd4ba/scratchpad/audio/narration/'
dur=lambda f: float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
starts=[];t=0
for n in range(8): starts.append(t); t+=dur(f'{N}slow{n}.wav')+(1 if n<7 else 0)
TOTAL=dur(N+'../narasi-22-adis.mp3')
segs=json.load(open('words.json'))
W=[(re.sub(r"[^a-z0-9]","",w['w'].lower()),w['s']) for s in segs for w in s['words']]
F=lambda n,d:{"type":"flow","n":n,"desc":d}
B=lambda t,s="",style="light":{"type":"big","t":t,"s":s,"style":style}
S=lambda v,l:{"type":"stat","v":v,"l":l}
L=lambda n,t:{"type":"lesson","n":n,"t":t}
J=lambda k,r,m:{"type":"jp","k":k,"r":r,"m":m}
T={0:[(None,S("1 in 3","people in Japan are over 65")),(["practice"],F(1,"Quiet Japanese street at morning, elderly woman walking")),(["caregiver"],B("I'm a caregiver in Japan","From Indonesia · dementia care, every day")),(["five","5"],B("5 lessons from Japan","that American families rarely hear","dark"))],
1:[(None,S("29.6%","of Japan is 65 or older")),(["thirtysix","36"],S("36 million","people aged 65+")),(["united","us"],B("The U.S. is heading the same way","just a few decades behind")),(["figure"],F(2,"Bright hallway of a Japanese care home")),(["doctor"],B("Not medical advice","Experience from inside the work")),(["worked"],B("3 years in Japanese care","2 years in a long-term care hospital · 1 year in a tokuyō")),(["nursing"],B("I didn't come from nursing.","A few months of training. Then real people.")),(["family"],B("Never trained for this?","I understand.")),(["everything"],B("Everything here can be learned.","","dark"))],
2:[(None,L(1,"Don't correct")),(["husband"],F(3,"Caregiver's hands holding an elderly person's hands")),(["correcting"],B("Correcting brings back the grief.","fresh, like the first time")),(["juyo","juyou"],J("受容","juyō","acceptance")),(["instead"],{"type":"dialog"}),(["lying"],B("Does the truth help her right now?","or does it only hurt?","dark"))],
3:[(None,L(2,"Help less")),(["jiritsu","shi"],J("自立支援","jiritsu shien","supporting independence")),(["button"],B("She buttons one.","I button the rest.")),(["every","skill"],B("Every skill not used is lost faster.")),(["question"],B("What can she still do?","…and how do I protect that?","dark")),(["laundry","fold"],B("Let it take longer.","Folding laundry · straightening clothes"))],
4:[(None,L(3,"Routine is medicine")),(["breakfast"],{"type":"schedule"}),(["brain"],F(4,"Simple Japanese breakfast table, green tea")),(["body"],B("The body remembers the routine.")),(["breaks"],B("When routine breaks,","agitation often starts.")),(["normal"],B("Routine teaches you their normal.","","dark")),(["resident"],B("One resident went completely still","at the table. Eyes open. No response.")),(["pressure"],S("70/58","blood pressure — very low")),(["panicked"],B("I called the nurse.","They went to the hospital by ambulance.")),(["caught"],B("I caught it because","I knew their normal.","dark")),(["anchors"],{"type":"list","title":"3 anchors at home","items":["Same wake-up time","Same lunch time","Same bedtime routine"]}),(["suddenly"],B("Sudden change → call 911","in minutes, not weeks: it's not \"just the dementia\"","alert"))],
5:[(None,L(4,"A community job")),(["thirteen","13"],S("13 million+","people trained as dementia supporters")),(["ninety","90"],B("90-minute training","→ an orange bracelet")),(["station"],F(5,"Japanese train station, a stranger kindly helps an elderly man")),(["restaurant"],F(6,"Small Tokyo restaurant, elderly waiter, smiling customer")),(["mistaken"],B("The Restaurant of Mistaken Orders","a pop-up in Tokyo","dark")),(["neighbors"],B("Tell the neighbors.","The pharmacist. The corner store."))],
6:[(None,L(5,"Caregivers need shifts")),(["many"],F(7,"Tired caregiver alone in the kitchen at 2 AM")),(["years"],B("3 shifts in a row.","Every day. For years.")),(["services"],B("Japan: day services","the family rests or works")),(["adult"],B("U.S.: adult day programs · respite care","Start with your local Area Agency on Aging")),(["break"],B("A break isn't abandoning them.","It's how you're still standing next year.","dark"))],
7:[(None,{"type":"list","title":"5 lessons from Japan","items":["Don't correct","Help less","Protect the routine","Build a circle","Take your shifts"]}),(["money"],B("No money needed.","Just practice.")),(["hardest"],B("Which one is hardest for you?","Tell me in the comments","dark")),(["wherever"],F(8,"Sunset over a Japanese town")),(["alone"],B("You're not doing this alone.","","dark"))]}
cards=[];miss=[]
for n in range(8):
    s0=starts[n]; s1=starts[n+1] if n<7 else TOTAL; cur=s0
    for kw,c in T[n]:
        if kw is None: st=s0
        else:
            hits=[t for w,t in W if s0-0.2<=t<s1 and t>=cur and w in kw]
            if not hits: miss.append((n,kw)); continue
            st=hits[0]-0.15
        c=dict(c,start=round(max(st,cur),2),sec=n); cards.append(c); cur=c["start"]+0.5
for i,c in enumerate(cards): c["end"]=round(cards[i+1]["start"] if i+1<len(cards) else TOTAL+3,2); c["id"]=i
json.dump(cards,open('cards.json','w'),indent=1)
print("cards",len(cards),"missing",miss)
for c in cards: print(f'{c["start"]:6.1f}-{c["end"]:6.1f} s{c["sec"]} {c["type"]:8} {c.get("t") or c.get("v") or c.get("k") or c.get("title") or c.get("desc") or ""}')
