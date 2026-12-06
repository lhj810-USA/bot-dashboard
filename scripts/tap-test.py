#!/usr/bin/env python3
"""JARVIS 터치 탭 회귀 테스트 (390x844, 모바일 터치 에뮬레이션).
모든 카테고리·가맹점·필터 칩·세그먼트 버튼·홈 타일을 실제 tap()으로 눌러 기대한 화면/필터가 활성화되는지 확인.
사용: python scripts/tap-test.py [URL] [chromium|webkit]   (암호는 비밀 폴더 passcode 파일에서 읽음, 저장소에 없음)
webkit = iPhone Safari 엔진(Playwright WebKit, iPhone 14 프로필)"""
import sys,os,urllib.parse
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else "http://localhost:8787/"
ENGINE=(sys.argv[2] if len(sys.argv)>2 else os.environ.get("ENGINE","chromium")).lower()
PW=open("/workspace/bot-dashboard-secrets/passcode").read().strip()
ok=0;fail=[]
def chk(c,msg):
    global ok
    if c: ok+=1
    else: fail.append(msg)
with sync_playwright() as p:
    if ENGINE=="webkit":
        b=p.webkit.launch()
        dev={k:v for k,v in p.devices["iPhone 14"].items() if k!="default_browser_type"};dev.update(viewport={"width":390,"height":844},reduced_motion="reduce")
        ctx=b.new_context(**dev)
    else:
        b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion="reduce",permissions=["clipboard-read","clipboard-write"])
    pg=ctx.new_page();errs=[]
    if ENGINE=="webkit":  # WebKit은 클립보드 권한 부여 API가 없어 쓰기 내용을 페이지 안에서 캡처해 같은 검사를 수행
        pg.add_init_script("try{const c=navigator.clipboard||{};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window._clip=String(t);return Promise.resolve()},readText:()=>Promise.resolve(window._clip||''),write:c.write&&c.write.bind(c)}})}catch(e){}")
    pg.add_init_script("speechSynthesis.speak=u=>{(window._spk=window._spk||[]).push(u.text)};speechSynthesis.cancel=()=>{window._cn=(window._cn||0)+1}")
    pg.on("pageerror",lambda e:errs.append(str(e)));pg.set_default_timeout(4000)
    pg.goto(URL);pg.wait_for_timeout(700);pg.fill("#pw",PW);pg.click("#lf button");pg.wait_for_timeout(4500)
    H=lambda:urllib.parse.unquote(pg.evaluate("location.hash.slice(1)"))
    V=lambda:pg.inner_text("#v")
    def nav(h): pg.evaluate(f"location.hash={h!r}");pg.wait_for_timeout(250)
    def tap(loc):
        loc.evaluate("e=>e.scrollIntoView({block:'center'})");pg.wait_for_timeout(60)
        try: loc.tap()
        except Exception:
            # 헤드리스 WebKit은 프레임이 느려 'stable' 판정이 늦을 수 있음 → 한 번 더 길게 기다린 뒤 시도
            pg.wait_for_timeout(800)
            try: loc.tap(timeout=12000)
            except Exception: loc.tap(force=True)
        pg.wait_for_timeout(220)
    def good(tag):
        t=V();chk(len(t)>15 and "표시 오류" not in t,f"{tag}: 빈 화면/오류")
    # 1 home tiles (legacy dashboard lives at #dash)
    nav("dash");n=pg.locator(".tiles.home .tile").count();chk(n>=20,f"dash tiles {n}")
    for i in range(n):
        nav("dash");t=pg.locator(".tiles.home .tile").nth(i);exp=t.get_attribute("data-go");tap(t);chk(H()==exp,f"dash tile {exp} -> {H()}");good("tile "+exp)
    # 2 money segments + category / merchant bars
    for mode,pref in [("카테고리","cat:"),("가맹점","mer:")]:
        nav("money");tap(pg.locator(".seg button",has_text=mode).first);chk("on" in (pg.locator(".seg button",has_text=mode).first.get_attribute("class") or ""),f"seg {mode} active")
        cnt=pg.locator(".card .bar[data-go]").count();chk(cnt>0,f"{mode} bars {cnt}")
        for i in range(cnt):
            nav("money");tap(pg.locator(".seg button",has_text=mode).first);bar=pg.locator(".card .bar[data-go]").nth(i);exp=bar.get_attribute("data-go");name=bar.locator("span").inner_text()
            tap(bar);chk(H()==exp and H().startswith(pref),f"{mode} '{name}' -> {H()}");chk(name[:12] in V(),f"{mode} '{name}' 내용");good(exp)
    for lab in ["30일","60일","90일","주별","요일","일별"]:
        nav("money");s=pg.locator(".seg button",has_text=lab).first;tap(s);chk("on" in (pg.locator(".seg button",has_text=lab).first.get_attribute("class") or ""),f"seg {lab} active")
    nav("money");tap(pg.locator(".seg button",has_text="카테고리").first);lg=pg.locator(".dnw .lg span[data-go]")
    for i in range(lg.count()):
        nav("money");tap(pg.locator(".seg button",has_text="카테고리").first);e=pg.locator(".dnw .lg span[data-go]").nth(i);exp=e.get_attribute("data-go");tap(e);chk(H()==exp,f"legend {exp}")
    # 3 table sort + filters
    nav("money");th=pg.locator("table.tb th",has_text="금액");tap(th);chk("on" in (pg.locator("table.tb th",has_text="금액").get_attribute("class") or ""),"sort 금액 active")
    sel=pg.locator(".tf select").first;opts=[o for o in sel.locator("option").all_inner_texts() if o!="전체 분류"]
    for o in opts:
        sel.select_option(label=o);pg.wait_for_timeout(120);cats=pg.locator("table.tb tbody td:nth-child(3)").all_inner_texts();chk(cats and all(c==o for c in cats),f"filter {o}")
    sel.select_option(index=0);pg.fill("#tfq","");
    # 4 expanded chart drill (x:spend) incl. SVG bar hit targets
    for r in ["7","30","60","90"]:
        nav("x:spend");tap(pg.locator(".seg button",has_text=r+"일").first);chk("on" in (pg.locator(".seg button",has_text=r+"일").first.get_attribute("class") or ""),f"range {r} active")
    nav("x:spend");hits=pg.locator("svg .hit");hc=hits.count();chk(hc>0,"svg hits")
    for i in range(hc):
        nav("x:spend");h=pg.locator("svg .hit").nth(i);exp=h.get_attribute("data-go");tap(h);chk(H()==exp,f"svg bar {exp} -> {H()}");good(exp)
    nav("x:spend");cb=pg.locator(".card .bar[data-go]");
    for i in range(cb.count()):
        nav("x:spend");e=pg.locator(".card .bar[data-go]").nth(i);exp=e.get_attribute("data-go");tap(e);chk(H()==exp,f"x:spend bar {exp}")
        if exp.startswith("cat:"):
            m=pg.locator(".card .bar[data-go^='mer:']")
            if m.count(): e2=m.first;exp2=e2.get_attribute("data-go");tap(e2);chk(H()==exp2,f"cat->mer {exp2}");chk(pg.locator(".row[data-go^='tx:']").count()>0,f"mer tx list {exp2}")
    # 5 interest top20 chips
    nav("itop");chips=pg.locator("#itchips .chip");nc=chips.count();chk(nc>1,"itop chips")
    for i in range(nc):
        nav("itop");c=pg.locator("#itchips .chip").nth(i);v=c.get_attribute("data-v");tap(c);act=pg.locator("#itchips .chip.on");chk(act.count()==1 and act.get_attribute("data-v")==v,f"chip {v} active")
        if v: tags=pg.locator(".nrow .tchip").all_inner_texts();chk(tags and all(t==v for t in tags),f"chip {v} filter")
    nav("imap");chk(pg.locator("#itchips .chip").count()>1,"imap has top20 chips")
    # 6 news sections + source chips
    for sec in ["top","local","us","kr"]:
        nav("news:"+sec);good("news "+sec);chk(pg.locator("a.nrow").count()>0,f"news {sec} items")
        ch=pg.locator(".fchips .chip")
        for i in range(1,min(ch.count(),6)):
            nav("news:"+sec);c=pg.locator(".fchips .chip").nth(i);v=c.get_attribute("data-v");tap(c);chk(pg.locator(".fchips .chip.on").get_attribute("data-v")==v,f"news chip {v}")
    nav("news:top");tap(pg.locator(".seg button",has_text="지역 뉴스"));chk(H()=="news:local","news seg")
    # 7 weather
    for lab,st in [("30일","30"),("위성·레이더 지도","map"),("7일","7")]:
        nav("wxold");tap(pg.locator(".seg button",has_text=lab).first);chk(pg.evaluate("window._wr")==st,f"wx {lab}")
    # 8 categories page
    nav("cats");n=pg.locator(".ctile").count()
    for i in range(n):
        nav("cats");c=pg.locator(".ctile").nth(i);exp=c.get_attribute("data-go");tap(c);chk(H()==exp,f"cat tile {exp}");good(exp)
    # ===== 9 v12 customization =====
    on=lambda loc:"on" in (loc.get_attribute("class") or "")
    nav("dash");tap(pg.locator(".vchips [data-view='투자']"));chk(on(pg.locator(".vchips [data-view='투자']")),"view 투자 active")
    n2=pg.locator("#htiles .tile").count();tap(pg.locator(".vchips [data-view='기본']"));chk(pg.locator("#htiles .tile").count()>n2,f"view 기본 shows more tiles {n2}")
    tap(pg.locator("#edBtn"));chk(pg.locator("#htiles.ed").count()==1,"edit mode on")
    k0=pg.locator("#htiles .tile").nth(0).get_attribute("data-k");tap(pg.locator("#htiles .tile").nth(0).locator("[data-ea='dn']"));chk(pg.locator("#htiles .tile").nth(1).get_attribute("data-k")==k0,"edit move ▶")
    tap(pg.locator(f"#htiles .tile[data-k='{k0}'] [data-ea='sz']"));chk("sz-M" in pg.locator(f"#htiles .tile[data-k='{k0}']").get_attribute("class"),"edit size S→M")
    k5=pg.locator("#htiles .tile").nth(5).get_attribute("data-k");tap(pg.locator(f"#htiles .tile[data-k='{k5}'] [data-ea='pin']"));chk(pg.locator("#htiles .tile").nth(0).get_attribute("data-k")==k5,"pin → first")
    k2=pg.locator("#htiles .tile").nth(2).get_attribute("data-k");tap(pg.locator(f"#htiles .tile[data-k='{k2}'] [data-ea='hide']"));chk("hid" in pg.locator(f"#htiles .tile[data-k='{k2}']").get_attribute("class"),"hide toggled")
    a=pg.locator("#htiles .tile").nth(3);ka=a.get_attribute("data-k");a.locator(".hd").evaluate("e=>e.scrollIntoView({block:'center'})");pg.wait_for_timeout(100);ha=a.locator(".hd").bounding_box();bb=pg.locator("#htiles .tile").nth(5).bounding_box()
    pg.mouse.move(ha["x"]+6,ha["y"]+6);pg.mouse.down();pg.wait_for_timeout(400);pg.mouse.move(bb["x"]+bb["width"]/2,bb["y"]+bb["height"]/2,steps=8);pg.mouse.up();pg.wait_for_timeout(300)
    ks=[x.get_attribute("data-k") for x in pg.locator("#htiles .tile").all()];chk(ks.index(ka)!=3,f"drag reorder {ka} -> {ks.index(ka)}")
    tap(pg.locator("#edBtn"));chk(pg.locator("#htiles.ed").count()==0 and pg.locator(f"#htiles .tile[data-k='{k2}']").count()==0,"edit off, hidden tile gone")
    fab=pg.locator("#fab")
    if fab.count() and fab.first.is_visible():
        tap(fab)
    else:
        pg.keyboard.press("Control+k");pg.wait_for_timeout(200)
    chk(pg.locator("#pal.on").count()==1,"palette open via ⌘ button or Ctrl-K");pg.fill("#palq","DCA");pg.wait_for_timeout(100);tap(pg.locator("#pall .pi").first);chk(H()=="rich:dca",f"palette → rich:dca {H()}");chk(pg.locator("#pal.on").count()==0,"palette closed")
    pg.keyboard.press("Control+k");pg.wait_for_timeout(200);chk(pg.locator("#pal.on").count()==1,"Ctrl-K opens");pg.keyboard.type("설정");pg.keyboard.press("Enter");pg.wait_for_timeout(300);chk(H()=="set","palette enter → set")
    pg.evaluate("document.activeElement.blur()");pg.keyboard.press("g");pg.keyboard.press("r");pg.wait_for_timeout(250);chk(H()=="rich","shortcut g r")
    # ===== 10 wealth suite =====
    nav("rich");cnt=pg.locator(".tiles.home .tile").count();chk(cnt==13,f"rich tiles {cnt}")
    for i in range(cnt):
        nav("rich");t=pg.locator(".tiles.home .tile").nth(i);exp=t.get_attribute("data-go");tap(t);chk(H()==exp,f"rich tile {exp}");good(exp)
    nav("rich:goal");b0=pg.inner_text("#pj");pg.locator("[data-sl='monthly']").evaluate("e=>{e.value=3000;e.dispatchEvent(new Event('input',{bubbles:true}))}");pg.wait_for_timeout(150);chk(pg.inner_text("#pj")!=b0,"goal slider updates projection");chk(pg.locator("#pj svg path").count()>=4,"projection lines + MC band")
    pg.locator("[data-sl='cut0']").evaluate("e=>{e.value=20;e.dispatchEvent(new Event('input',{bubbles:true}))}");pg.wait_for_timeout(150);chk("단축" in pg.inner_text("#pj"),"cut slider → years saved")
    nav("rich:dca")
    for s2 in ["ETH","SPY","BTC"]:
        tap(pg.locator(f"[data-ds='{s2}']"));chk(on(pg.locator(f"[data-ds='{s2}']")),f"dca {s2} active");chk("평가액" in V(),f"dca {s2} result")
    tap(pg.locator(".seg button",has_text="매일"));chk(on(pg.locator(".seg button",has_text="매일")),"dca freq active")
    nav("rich:side");pg.fill("#ss","tapcheck");pg.fill("#sa","123");tap(pg.locator("#sadd"));chk("tapcheck" in V() and "$123" in V(),"side income add")
    tap(pg.locator("[data-del^='side:']").first);chk("tapcheck" not in V(),"side income delete")
    nav("rich:habits");tap(pg.locator("[data-hab='0']"));chk(on(pg.locator("[data-hab='0']")),"habit check on");nav("home");nav("rich:habits");chk(on(pg.locator("[data-hab='0']")),"habit persists");tap(pg.locator("[data-hab='0']"))
    nav("rich:subs");sb=pg.locator("[data-sub]").first;nm=sb.get_attribute("data-sub");tap(sb);chk(on(pg.locator("[data-sub]").first),"sub select on");tap(pg.locator("[data-sub]").first)
    nav("rich:watch");pg.fill("#wls","DOGE");tap(pg.locator("#wladd"));chk("DOGE" in V(),"watch add");tap(pg.locator("[data-wdel='crypto:DOGE']"));chk("DOGE" not in V(),"watch remove")
    nav("rich:opp");oc=pg.locator("[data-ot]").count();chk(oc>1,"opp chips")
    for i in range(oc):
        nav("rich:opp");c=pg.locator("[data-ot]").nth(i);v=c.get_attribute("data-ot");tap(c);chk(on(pg.locator(f"[data-ot='{v}']")),f"opp chip {v or '전체'}")
    # ===== 11 AI =====
    nav("ai");good("ai");chk(pg.locator(".act").count()==3,"3 next actions")
    a0=pg.locator(".act").first;exp=a0.get_attribute("data-go");tap(a0);chk(H()==exp,"action tap → "+exp)
    nav("ai:ask");tap(pg.locator("[data-apc]").nth(1));chk(on(pg.locator("[data-apc]").nth(1)),"prompt category active")
    tap(pg.locator("[data-ap]").first);chk(len(pg.input_value("#aiq"))>10,"prompt fills textarea")
    tap(pg.locator("[data-ctx='news']"));chk(on(pg.locator("[data-ctx='news']")),"ctx chip on");chk("관심 뉴스" in pg.locator("#aipv").text_content(),"ctx in prompt")
    tap(pg.locator("#aicopy"));clip=pg.evaluate("navigator.clipboard.readText()");chk("[JARVIS 문맥" in clip and "[질문]" in clip,"prompt copied to clipboard")
    nav("home");pg.fill("#txt","자비스 이번 달 어디서 줄일까");pg.locator("#txt").press("Enter");pg.wait_for_timeout(400);chk(H()=="ai:ask" and "줄일까" in pg.input_value("#aiq"),"command bar → AI assistant")
    # ===== 13 v13 visuals =====
    nav("dash");chk(pg.locator(".whero .fst").count()==5,"funnel 5 stages");chk("$" in pg.locator(".whero .fst").first.inner_text(),"funnel real income")
    f2=pg.locator(".whero .fst").nth(1);ex=f2.get_attribute("data-go");tap(f2);chk(H()==ex,"funnel stage → "+ex)
    nav("dash");tap(pg.locator(".nav13 [data-go='const']"));chk(H()=="const","dash → constellation")
    chk(pg.locator(".cnode").count()==9,"9 domain nodes");chk(pg.locator(".cdot").count()>20,"item dots")
    tap(pg.locator(".pill[data-act='cf:money']"));chk(on(pg.locator(".pill[data-act='cf:money']")) and pg.locator(".clg").count()==1,"pill filter money")
    tap(pg.locator(".cnode[data-act='cf:inv']"));chk(on(pg.locator(".pill[data-act='cf:inv']")),"node tap filters")
    tap(pg.locator("[data-act='cvw:list']"));chk(pg.locator(".csvg").count()==0 and pg.locator(".clist .row").count()>0,"list toggle");tap(pg.locator("[data-act='cvw:sky']"));tap(pg.locator(".pill[data-act='cf:all']"))
    d0=pg.locator(".cdot").first;ex=d0.get_attribute("data-go");d0.dispatch_event("click");pg.wait_for_timeout(250);chk(H()==ex,"dot → "+ex)
    nav("tl");chk(pg.locator(".tlb").count()>3,"timeline bars");chk(pg.locator(".tlh").count()==35,"35 day columns")
    g=pg.locator("[data-act^='tlf:']").nth(1);tap(g);chk(on(g),"timeline filter");tap(pg.locator("[data-act='tlf:all']"))
    b0=pg.locator(".tlb").first;ex=b0.get_attribute("data-go");tap(b0);chk(H()==ex,"bar → "+ex)
    nav("board");n0=pg.locator(".kc").count();chk(n0>0,"board seeded");pg.fill("#kin","테스트카드");tap(pg.locator("[data-act='badd']"));chk(pg.locator(".kc",has_text="테스트카드").count()==1,"card added")
    c=pg.locator(".kc",has_text="테스트카드");cid=c.get_attribute("data-id");tap(c.locator("[data-act^='bm:']"));chk(pg.locator(f".kcol[data-col='doing'] .kc[data-id='{cid}']").count()==1,"card ▶ to 진행")
    st=pg.locator(f".kc[data-id='{cid}'] .stars");s0=st.inner_text();tap(st);chk(pg.locator(f".kc[data-id='{cid}'] .stars").inner_text()!=s0,"priority star")
    h=pg.locator(f".kc[data-id='{cid}'] .kd");h.scroll_into_view_if_needed();bb=h.bounding_box();tgt=pg.locator(".kcol[data-col='look']").bounding_box()
    pg.mouse.move(bb["x"]+5,bb["y"]+5);pg.mouse.down();pg.mouse.move(tgt["x"]+40,bb["y"]+5,steps=5);pg.mouse.up();pg.wait_for_timeout(300)
    chk(pg.locator(f".kcol[data-col='look'] .kc[data-id='{cid}']").count()==1,"drag card → 알아보기")
    nd=pg.locator(".dec").count()
    if nd: tap(pg.locator(".dec .btnp").first);chk(pg.locator(".dec").count()==nd-1,"decision → board")
    pg.reload();pg.wait_for_timeout(1500)
    if pg.locator("#pw").is_visible(): pg.fill("#pw",PW);pg.click("#lf button")
    pg.wait_for_timeout(3500);nav("board");chk(pg.locator(".kc",has_text="테스트카드").count()==1,"board persisted (encrypted)")
    chk("테스트카드" not in pg.evaluate("localStorage.jv_sec||''"),"board stored encrypted")
    tap(pg.locator(f".kc[data-id='{cid}'] [data-act^='bm:']").last);tap(pg.locator(f".kc[data-id='{cid}'] [data-act^='bm:']").last);tap(pg.locator(f".kc[data-id='{cid}'] [data-act^='bm:']").last);tap(pg.locator(f".kc[data-id='{cid}'] [data-act^='bx:']"));chk(pg.locator(".kc",has_text="테스트카드").count()==0,"card delete")
    for r in ["money","inv","news","bots"]:
        nav(r);chk(pg.locator(".anat .an-st > div").count()>=1,"category hero "+r)
    nav("set");tap(pg.locator(".seg button",has_text="라이트"));chk(pg.evaluate("getComputedStyle(document.body).backgroundColor")!="rgb(0, 0, 0)" and pg.evaluate("getComputedStyle(document.documentElement).filter")=="none","real light theme (no invert)");tap(pg.locator(".seg button",has_text="시안"))
    # ===== 14 v14 =====
    nav("dash");chk(pg.locator(".want").count()>=1 and pg.locator(".strip .ytc").count()>=1 and pg.locator(".oc").count()>=3,"dash v14 blocks")
    nav("want");chk(len(pg.locator("#wtx").inner_text())>40,"want paragraph");chk(pg.locator(".wl li").count()==3,"3 ranked wants");chk("추정" in pg.locator(".want").inner_text(),"inference label")
    tap(pg.locator("[data-act='speak']").first);chk(not errs,"speak no error")
    tap(pg.locator("[data-act^='wfb:']").first);chk("want" in pg.evaluate("Object.keys(SECS||{})").__str__(),"want feedback stored")
    nav("mopp");n=pg.locator(".oc").count();chk(n>=8,f"opps {n}");chk(pg.locator(".oc a[href^='http']").count()==n,"every opp has source link")
    p=pg.locator("[data-act^='ocf:']").nth(1);tap(p);chk(pg.locator(".oc").count()<n,"opp filter");tap(pg.locator("[data-act='ocf:all']"))
    o=pg.locator(".oc").first;oid=o.get_attribute("data-oid");tap(o.locator("[data-act^='osave:']"));chk(pg.evaluate(f"((SECS.board||{{}}).cards||[]).some(c=>c.oid==='{oid}')"),"opp → board")
    c=pg.locator("[data-act^='ck:']").first;tap(c);chk(pg.locator("[data-act^='ck:']").first.is_checked(),"checklist check")
    nav("me");pg.locator("[data-mef='city']").fill("테스트시티");tap(pg.locator("[data-act='mesave']"));pg.wait_for_timeout(500)
    nav("odd");n=pg.locator(".odc").count();chk(n>=10,f"oddities {n}");tap(pg.locator("[data-act^='odf:']").nth(3));chk(pg.locator(".odc").count()<n,"odd filter");tap(pg.locator("[data-act='odf:all']"))
    tap(pg.locator("[data-act^='olk:']").first);tap(pg.locator("[data-act='odf:saved']"));chk(pg.locator(".odc").count()>=1,"odd like → saved")
    nav("yt");y=pg.locator(".ytc:not(.sm)");chk(y.count()==10,f"youtube exactly 10 ({y.count()})")
    chk(all("i.ytimg.com/vi/" in (y.nth(i).locator("img").get_attribute("src") or "") and "watch?v=" in (y.nth(i).locator("a.yti").get_attribute("href") or "") for i in range(y.count())),"yt thumbs+links valid")
    first=y.first.locator("a.yti").get_attribute("data-yt");tap(y.first.locator("[data-act^='ylk:']"));tap(pg.locator(".ytc:not(.sm)").first.locator("[data-act^='yno:']"));pg.wait_for_timeout(300)
    chk(pg.locator(f".ytc:not(.sm) a[data-yt='{first}']").count()==0 and pg.locator(".ytc:not(.sm)").count()==10,"not-interested replaces, still 10")
    pg.reload();pg.wait_for_timeout(1500)
    if pg.locator("#pw").is_visible(): pg.fill("#pw",PW);pg.click("#lf button")
    pg.wait_for_timeout(3500);nav("me");chk(pg.locator("[data-mef='city']").input_value()=="테스트시티","profile persisted");chk("테스트시티" not in pg.evaluate("localStorage.jv_sec||''"),"profile encrypted")
    pg.locator("[data-mef='city']").fill("");tap(pg.locator("[data-act='mesave']"))
    # ===== 14.1 TTS player + interests + Takeout importer =====
    nav("want");tap(pg.locator("[data-act='speak']").first);tp=pg.locator("#ttsp")
    chk(tp.is_visible() and pg.evaluate("(window._spk||[]).length")>=1,"tts player shows while speaking")
    c0=pg.evaluate("window._cn||0");tap(pg.locator("#ttsPause"));chk("이어듣기" in pg.locator("#ttsPause").inner_text() and pg.evaluate("window._cn||0")>c0,"tts pause (cancel workaround)")
    s0=pg.evaluate("_spk.length");tap(pg.locator("#ttsPause"));chk("일시정지" in pg.locator("#ttsPause").inner_text() and pg.evaluate("_spk.length")>s0,"tts resume re-speaks")
    pg.select_option("#ttsRate","1.2");pg.wait_for_timeout(200);chk(pg.evaluate("localStorage.jv_ttsr")=="1.2" and pg.evaluate("TTS.rate")==1.2,"tts speed 1.2")
    tap(pg.locator("#ttsStop"));chk(not tp.is_visible(),"tts stop hides player")
    tap(pg.locator("[data-act='speak']").first);nav("home");pg.wait_for_timeout(200);chk(not tp.is_visible(),"tts auto-stop on route change")
    pg.evaluate("speechSynthesis.speak(new SpeechSynthesisUtterance('브리핑 테스트입니다.'))");chk(tp.is_visible(),"legacy briefing speak uses player");tap(pg.locator("#ttsStop"))
    pg.evaluate("localStorage.jv_ttsr=1;TTS.rate=1")
    nav("me");chk(pg.locator("[data-go='interests']").count()>=1,"profile → interests link")
    nav("interests");chk("JARVIS는 이렇게 관심사를 알아요" in V(),"interests explainer");chk(pg.locator(".irow .isb",has_text="대화에서 추정").count()>=1,"conversation source badge")
    pg.fill("#iin","테스트관심사");tap(pg.locator("[data-act='iadd']"));r=pg.locator(".irow",has_text="테스트관심사");chk(r.count()==1 and "말씀하신 것" in r.inner_text(),"interest added (said)")
    ch=pg.locator("[data-act^='ipick:']").first;pt=ch.inner_text();tap(ch);pg.wait_for_timeout(150);chk(pg.locator(".irow",has_text=pt).filter(has_text="직접 선택").count()>=1,"interest picked")
    w0=float(r.locator(".ir-a .mut").inner_text().split()[-1]);tap(r.locator("[data-act^='iadj:']").first);r=pg.locator(".irow",has_text="테스트관심사");chk(float(r.locator(".ir-a .mut").inner_text().split()[-1])>w0,"interest boost")
    tap(r.locator("[data-act^='iwhy:']"));chk(pg.locator(".irow",has_text="테스트관심사").locator(".iwhy").count()==1,"why explainer")
    tap(pg.locator(".irow",has_text="테스트관심사").locator("[data-act^='imute:']"));chk("muted" in (pg.locator(".irow",has_text="테스트관심사").get_attribute("class") or ""),"interest mute")
    chk("테스트관심사" not in pg.evaluate("localStorage.jv_sec||''"),"interests encrypted")
    tap(pg.locator(".irow",has_text="테스트관심사").locator("[data-act^='idel:']"));chk(pg.locator(".irow",has_text="테스트관심사").count()==0,"interest delete")
    tap(pg.locator(".irow",has_text=pt).filter(has_text="직접 선택").first.locator("[data-act^='idel:']"))
    import os;fx=os.path.join(os.path.dirname(os.path.abspath(__file__)),"fixtures")
    pg.set_input_files("#tkfile",[os.path.join(fx,f) for f in ["synthetic-watch-history.json","synthetic-subscriptions.csv","synthetic-watch-history.html"]]);pg.wait_for_timeout(1200)
    t=pg.locator("#tkr").inner_text() if pg.locator("#tkr").count() else "";chk("시청 10" in t and "구독 2" in t and "시청 1 " in t,"takeout import json/csv/html: "+t.replace("\n"," | "))
    chk(pg.evaluate("IST().imp.watched")==11,"ads skipped, 11 watched");chk("test video" not in pg.evaluate("JSON.stringify(SECS)"),"only aggregates stored (no titles)")
    chk(pg.locator(".irow .isb",has_text="유튜브 기록").count()>=1,"youtube source badge");chk("1개는 아직 수집 목록에 없어요" in V(),"unmatched subscription reported")
    nav("yt");chk(pg.locator(".ytc:not(.sm)").count()==10,"yt still 10 after import");chk(pg.locator(".ytc",has_text="구독 채널").count()+pg.locator(".ytc",has_text="자주 보는 채널").count()>=1,"imported channels boost picks")
    nav("interests");tap(pg.locator("[data-act='tkclr']"));chk(pg.evaluate("JSON.stringify(IST().imp)")=="{}","import cleared")
    # ===== 12 settings =====
    nav("set")
    for th in ["라이트","앰버","시안"]:
        tap(pg.locator(".seg button",has_text=th));chk(on(pg.locator(".seg button",has_text=th)),f"theme {th}")
    chk(pg.evaluate("document.documentElement.dataset.theme")=="cyan","theme attr")
    tap(pg.locator(".seg button",has_text="크게"));chk(pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--fz').trim()")=="1.15","font size")
    tap(pg.locator(".seg button",has_text="보통").nth(1))
    tap(pg.locator(".seg button",has_text="촘촘"));chk(pg.evaluate("document.documentElement.dataset.dens")=="c","density");tap(pg.locator(".seg button",has_text="보통").first)
    order0=pg.evaluate("(JSON.parse(localStorage.jv_set||'{}').tabs||[]).slice()")
    tap(pg.locator("[data-tmv='money:-1']"))
    order1=pg.evaluate("(JSON.parse(localStorage.jv_set||'{}').tabs||[]).slice()")
    chk(order1!=order0,"tab reorder stored")
    tap(pg.locator("[data-tab='set']"))
    chk("set" in pg.evaluate("JSON.parse(localStorage.jv_set||'{}').tabs||[]"),"tab show 설정 stored")
    chk(pg.locator("#tabs button").count()==6,"dock stays 6 hubs incl. 비서")
    pg.fill("#qal","테스트QA");tap(pg.locator("#qadd"));nav("dash");chk("테스트QA" in pg.locator(".qa").inner_text(),"quick action added")
    nav("set");pg.fill("#vnm","테스트뷰");tap(pg.locator("#vadd"));nav("dash");chk(on(pg.locator(".vchips [data-view='테스트뷰']")),"view added+active")
    nav("set:gallery");g0=pg.locator("[data-gw]").first;gk=g0.get_attribute("data-gw");st0=on(g0);tap(g0);chk(on(pg.locator(f"[data-gw='{gk}']"))!=st0,"gallery toggle")
    nav("set")
    with pg.expect_download() as dl: tap(pg.locator("#sexp"))
    chk(dl.value.suggested_filename.startswith("jarvis-settings"),"export file")
    tap(pg.locator("#srst"));tap(pg.locator("#srst"));chk(pg.evaluate("JSON.parse(localStorage.jv_set).view")=="기본","reset")
    # ===== 14.2 passcode change: device store survives =====
    OLD="synthetic-old-code-142"
    def mkctx():
        c=b.new_context(viewport={"width":390,"height":844},reduced_motion="reduce");q=c.new_page();q.on("pageerror",lambda e:errs.append(str(e)));q.set_default_timeout(4000);return c,q
    seed=f"""async()=>{{const salt=crypto.getRandomValues(new Uint8Array(16)),k=await pwKey({OLD!r},salt),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({{name:"AES-GCM",iv}},k,new TextEncoder().encode(JSON.stringify({{me:{{city:"복구테스트시티"}}}}))));localStorage.setItem("jv_sec",JSON.stringify({{v:1,s:h64(salt),i:h64(iv),c:h64(c)}}));localStorage.removeItem("jv_sec_locked")}}"""
    c2,q=mkctx();q.goto(URL);q.wait_for_timeout(800);q.evaluate(seed);q.reload();q.wait_for_timeout(800)
    q.fill("#pw",PW);q.click("#lf button");q.wait_for_timeout(4500)
    chk(q.locator("#secrec").is_visible(),"old-code store → recovery prompt");chk(q.evaluate("localStorage.jv_sec_locked||''").count("c")>0 and q.evaluate("!localStorage.jv_sec"),"undecryptable store backed up, not overwritten")
    q.evaluate("location.hash='me'");q.wait_for_timeout(300);q.evaluate("saveSec()");q.wait_for_timeout(400);chk(q.evaluate("!localStorage.jv_sec"),"no save while locked")
    q.fill("#secold","wrong-code");q.click("#secgo");q.wait_for_timeout(2500);chk("맞지 않아요" in q.inner_text("#secer"),"wrong old code rejected")
    q.fill("#secold",OLD);q.click("#secgo");q.wait_for_timeout(3000);chk(q.locator("#secrec").count()==0 and q.evaluate("(SECS.me||{}).city")=="복구테스트시티","recovered with old code")
    q.wait_for_timeout(600);chk(q.evaluate("!!localStorage.jv_sec && !localStorage.jv_sec_locked"),"re-encrypted, backup cleared")
    chk(q.evaluate(f"(async()=>{{try{{await secDec(localStorage.jv_sec,{PW!r});return true}}catch(e){{return false}}}})()") and "복구테스트시티" not in q.evaluate("localStorage.jv_sec"),"store now opens with current code, encrypted")
    c2.close()
    c2,q=mkctx();q.goto(URL);q.wait_for_timeout(800);q.evaluate(seed);q.reload();q.wait_for_timeout(800);q.fill("#pw",PW);q.click("#lf button");q.wait_for_timeout(4500)
    q.click("#secskip");chk(q.locator("#secrec").count()==1 and "정말" in q.inner_text("#secskip"),"skip needs confirmation");q.click("#secskip");q.wait_for_timeout(600)
    chk(q.locator("#secrec").count()==0 and q.evaluate("JSON.parse(localStorage.jv_sec_locked).length")==1,"skip keeps backup")
    q.evaluate("ACT.secrec()");chk(q.locator("#secrec").is_visible(),"retry later from palette action");c2.close()
    c2,q=mkctx();q.goto(URL);q.wait_for_timeout(500);q.evaluate("localStorage.jv_pw='stale-remembered-code'");q.reload();q.wait_for_timeout(4000)
    chk(q.locator("#lock").is_visible() and q.locator("#pw").is_visible() and not q.evaluate("localStorage.jv_pw"),"stale remembered code → unlock screen, cleared")
    q.fill("#pw",PW);q.click("#lf button");q.wait_for_timeout(4000);chk(not q.locator("#lock").is_visible(),"then unlock works");c2.close()
    # ===== 15 v15 brief / score / since / recur / pacing / search =====
    nav("dash");chk(pg.locator(".s15").count()==1,"dash readiness");chk(pg.locator(".b15c").count()>=3,"dash brief cards");chk(pg.locator(".qa15").count()==1 and pg.locator(".fresh15").count()==1,"dash quick actions + freshness")
    chk(pg.locator(".b15-dot").count()==pg.locator(".b15c").count(),"brief dots match cards")
    nav("brief15");chk(pg.locator(".b15c").count()>=3 and "오늘 분량은 여기까지" in V(),"brief page + closer")
    tap(pg.locator(".b15-dot").nth(1));chk("on" in (pg.locator(".b15-dot").nth(1).get_attribute("class") or ""),"brief dot")
    nav("score");chk("추정" in V() and pg.locator(".ev15 .r15").count()>=2,"score explainer")
    nav("nwtl");chk("$" in V() and "페이스" in V(),"net worth pacing")
    nav("recur");chk(pg.locator(".rcal .rd").count()>=21 and ("금액이 바뀐" in V() or "정기결제" in V()),"recur calendar")
    nav("nudge");chk(pg.locator(".n15").count()>=3,"nudges")
    nav("home");tap(pg.locator("[data-act='jupd']").first) if pg.locator("[data-act='jupd']").count() else pg.evaluate("ACT.jupd()")
    pg.wait_for_timeout(300);clip=pg.evaluate("navigator.clipboard.readText()");chk(clip=="JARVIS 업데이트","update command copied")
    pg.fill("#q","YouTube");pg.wait_for_timeout(400);chk("유튜브" in V() or "검색 결과" in V(),"search covers more than tx/mail")
    pg.fill("#q","")
    # ===== 16 patterns / needs / visual HUD =====
    nav("home")
    nav("dash")
    chk(pg.locator(".kpi16 button").count()==5,"dash kpi row")
    chk(pg.locator(".home16 .needs16 button").count()>=7,"dash needs tiles")
    chk(pg.locator(".home16").count()==1 and pg.locator(".hud-side").count()==1,"dash hud shell")
    nav("patterns")
    chk(pg.locator(".hmap:not(.sm) .hcell").count()==7,"weekday spend heatmap")
    chk("거래 기록에 시각이 없어" in V(),"no invented hour-spend")
    chk("인사이트" in V() or pg.locator(".ins16 p").count()>=1,"rule insights")
    chk(pg.locator(".uhour").count()==1,"usage hour grid")
    nav("needs");chk(pg.locator(".needs16.page button").count()>=7,"needs page tiles")
    nav("forecast");chk("추정" in V() and ("전망" in V() or "예상" in V()),"forecast labeled estimate")
    nav("bills14");chk("$" in V() and ("결제" in V() or "14" in V()),"bills next 14")
    nav("nwchg");chk("순자산" in V(),"net worth change")
    nav("reply");chk("추정" in V() and "회신" in V(),"reply candidates")
    nav("week");chk(pg.locator(".week7 .wkd").count()==7,"week 7 days")
    nav("watchm");chk(pg.locator(".mvc").count()>=1 or "시세" in V(),"watch moves")
    nav("patterns");nav("forecast");pg.wait_for_timeout(200)
    chk(pg.evaluate("!!(SECS&&SECS.use&&((SECS.use.routes&&Object.keys(SECS.use.routes).length)||(SECS.use.hours||[]).some(Boolean)))"),"usage logged on device")
    chk(pg.evaluate("!/patterns|forecast/.test(localStorage.jv_sec||'')"),"usage log encrypted in jv_sec")
    c3=b.new_context(viewport={"width":1280,"height":900},reduced_motion="reduce");q=c3.new_page();q.on("pageerror",lambda e:errs.append("d:"+str(e)))
    q.goto(URL);q.wait_for_timeout(700)
    if q.locator("#pw").count():
        q.fill("#pw",PW);q.click("#lf button")
    try:
        q.wait_for_selector(".home18",timeout=8000)
    except Exception as e:
        chk(False,"desktop home18 visible: "+str(e)[:120])
    q.evaluate("location.hash='home'");q.wait_for_timeout(500)
    cols=q.evaluate("(()=>{const el=document.querySelector('.home18');return el?getComputedStyle(el).gridTemplateColumns:'missing'})()")
    chk((cols.count("px")>=2 or cols.count("fr")>=2) and "missing" not in cols,"desktop home18 is multi-column: "+str(cols))
    c3.close()
    # ===== 17 living HUD / globe / videos / assistant =====
    nav("dash")
    chk(pg.locator(".orbit17 button").count()>=6,"dash orbital launcher")
    chk(pg.locator(".greet17").count()>=1,"dash greeting")
    chk(pg.locator("#jcore").count()==1,"header living core")
    nav("globe");pg.wait_for_timeout(600)
    chk(pg.locator("#map20_main.leaflet-container").count()==1,"v20 real leaflet map on #globe")
    nav("world");chk(pg.locator(".reg").count()>=3 and "헤드라인" in V(),"world affairs regions")
    nav("videos");chk("관심 영상" in V(),"videos page")
    nav("inews");chk(pg.locator(".oc17").count()+pg.locator(".wall").count()>=1,"offbeat visual wall")
    nav("space");chk("우주" in V() or "과학" in V(),"space page")
    nav("near");chk("근처" in V(),"nearby page")
    nav("jarvis")
    chk(pg.locator("#askq").count()==1 and "눈치챈" in V(),"assistant box + noticed")
    pg.fill("#askq","오늘 볼 영상");tap(pg.locator("button[data-act='askgo']"));pg.wait_for_timeout(300)
    chk("영상" in V(),"ask about videos")
    chk(pg.evaluate("!/오늘 볼 영상/.test(localStorage.jv_sec||'')") or pg.evaluate("!localStorage.jv_sec"),"ask memory not plaintext in jv_sec")
    # ===== 18 premium hubs / life / future =====
    nav("home")
    chk(pg.locator(".home18").count()==1,"premium home shell")
    chk(pg.locator(".hero18 .hero-n").count()==1 and "순자산" in V(),"home hero net worth")
    chk(pg.locator(".kpi3 button").count()==3,"home 3 KPIs")
    chk(pg.locator(".focus18 li button").count()==3,"home direction 3")
    chk(pg.locator(".hubs5 button").count()==5,"home 5 hub doors")
    chk(pg.locator(".greet17").count()>=1,"home greeting")
    chk(pg.locator("#jfab").count()==0,"no floating assistant fab over dock")
    chk(pg.locator("#tabs button").count()==6,"dock has 6 hubs incl. 비서")
    tap(pg.locator(".hubs5 button").nth(0));chk(H()=="wealth","hub door → 돈")
    nav("wealth");good("wealth");chk("순자산" in V() and pg.locator(".wealth18").count()==1,"wealth hub")
    nav("life");good("life");chk(pg.locator(".life18 .area").count()>=6 and "데이터 없음" in V(),"life 6 areas incl. empty health")
    nav("future");good("future");chk("추정" in V() and pg.locator(".rings .ringc").count()>=3 and pg.locator(".scen article").count()==3,"future rings + 1/5/10y")
    nav("play");good("play");chk(pg.locator(".play18").count()==1,"play magazine")
    nav("world");chk(pg.locator(".reg").count()>=3 and "헤드라인" in V(),"world still has regions")
    nav("home");tap(pg.locator(".hubs5 [data-go='life']"));chk(H()=="life","hub door 나")
    # ===== 19 v19 all routes, feature tiles, new panels & zero-overlap check =====
    nav("all"); good("all")
    chk(pg.locator(".all19 .tile19").count() >= 70, "all-features launcher 70+ items")
    pg.fill("#allq", "구독"); pg.wait_for_timeout(150)
    chk(pg.locator(".all19 .tile19[data-go='subs19']").count() == 1, "all-features search finds subs19")
    tap(pg.locator(".all19 .tile19[data-go='subs19']")); chk(H() == "subs19", "all -> subs19"); good("subs19")
    nav("all"); pg.fill("#allq", ""); pg.wait_for_timeout(120)

    # New v19 routes & fixed V.x / V.orders / V.mail
    for rt in ["goals19", "packages19", "travel19", "dday19", "notes19", "orders", "xprof", "x", "routines", "conn", "drive", "gh", "eng", "side", "meet", "cal", "events", "sched", "unread", "important", "flag", "mailall", "mailx", "fx", "crypto", "stk", "paper", "wx", "news", "newall", "fortune", "reco", "imap", "const", "tl", "board", "want", "mopp", "me", "yt", "odd", "brief15", "score", "since", "nwtl", "recur", "nudge", "patterns", "needs", "forecast", "bills14", "nwchg", "reply", "week", "watchm", "globe", "world", "videos", "inews", "space", "near", "jarvis", "dash"]:
        nav(rt); good("route:" + rt)
    nav("x:spend"); good("x:spend preserved")
    nav("xprof"); chk("팔로워" in V(), "xprof shows X profile")
    nav("packages19"); chk("배송" in V(), "packages19")
    if pg.locator("#v [data-go^='mail:']").count():
        tap(pg.locator("#v [data-go^='mail:']").first)
        chk("메일 상세" in V() and "찾을 수 없음" not in V(), "mailx item opens mail detail")

    # Notes encrypted add/toggle/delete
    nav("notes19")
    pg.fill("#n19t", "비밀메모테스트19")
    tap(pg.locator("[data-act='n19add']")); pg.wait_for_timeout(400)
    chk("비밀메모테스트19" in V(), "note added")
    chk("비밀메모테스트19" not in pg.evaluate("localStorage.jv_sec||''"), "note stored encrypted")
    tap(pg.locator(".ntog").first); chk("done" in (pg.locator(".ntog").first.get_attribute("class") or ""), "note toggled")
    tap(pg.locator(".ndel").first); chk("비밀메모테스트19" not in V(), "note deleted")

    # Goals & D-day encrypted add/delete
    nav("goals19")
    pg.fill("#g19n", "비상금19"); pg.fill("#g19v", "5000"); tap(pg.locator("[data-act='g19add']")); pg.wait_for_timeout(300)
    chk("비상금19" in V(), "goal added")
    tap(pg.locator("[data-act^='g19del:']").first); chk("비상금19" not in V(), "goal deleted")

    nav("dday19")
    pg.fill("#d19t", "디데이테스트19"); pg.fill("#d19d", "2026-12-31"); tap(pg.locator("[data-act='d19add']")); pg.wait_for_timeout(300)
    chk("디데이테스트19" in V(), "dday added")
    tap(pg.locator("[data-act^='d19del:']").first); chk("디데이테스트19" not in V(), "dday deleted")

    # Bot command picker on #life
    nav("life")
    chk(pg.locator(".botc19 .bcmd").count() == 8, "8 bot command buttons on life")
    tap(pg.locator(".botc19 .bcmd").first)
    chk(bool(pg.evaluate("document.getElementById('sel').value")), "bot command picker selects bot")

    # Feature tiles across hubs work
    for hub in ["wealth", "life", "world", "play", "jarvis"]:
        nav(hub)
        cnt = pg.locator(".tile19").count()
        chk(cnt >= 6, f"{hub} has {cnt} feature tiles")
        for i in range(cnt):
            nav(hub)
            tl = pg.locator(".tile19").nth(i)
            exp = tl.get_attribute("data-go")
            tap(tl)
            chk(H() == exp, f"{hub} tile {exp} -> {H()}")
            good(f"{hub}->{exp}")

    # ===== 20 real Leaflet map + tiles, encrypted Photos, Grok memory & extra sources =====
    tile_hits = []
    def on_req(req):
        if "arcgisonline.com" in req.url or "openstreetmap.org" in req.url:
            tile_hits.append(req.url)
    pg.on("request", on_req)
    nav("globe"); pg.wait_for_timeout(1200)
    chk(pg.locator("#map20_main.leaflet-container").count() == 1, "v20 map leaflet mounted")
    chk(pg.locator("#map20_main .leaflet-tile").count() >= 1 or len(tile_hits) >= 1, "v20 leaflet requested/rendered map tiles")
    chk(pg.locator(".map20-layers .mpill20").count() >= 6, "v20 map layer toggles")
    tap(pg.locator("[data-act='maplayer:photo']")); pg.wait_for_timeout(400)
    chk("on" in (pg.locator("[data-act='maplayer:photo']").get_attribute("class") or ""), "v20 photo layer toggled on")
    tap(pg.locator("[data-act='maplayer:all']")); pg.wait_for_timeout(300)
    tap(pg.locator("[data-act='mapfs']")); pg.wait_for_timeout(200)
    chk("fs" in (pg.locator("#map20_wrap").get_attribute("class") or ""), "v20 map fullscreen on")
    tap(pg.locator("[data-act='mapfs']")); pg.wait_for_timeout(200)
    chk("fs" not in (pg.locator("#map20_wrap").get_attribute("class") or ""), "v20 map fullscreen off")

    nav("home"); pg.wait_for_timeout(600)
    chk(pg.locator("#map20_home.leaflet-container").count() == 1, "v20 mini map on home")
    nav("world"); pg.wait_for_timeout(600)
    chk(pg.locator("#map20_world.leaflet-container").count() == 1, "v20 mini map on world")
    chk("Austin" in V() and "Seoul" in V(), "world clocks Austin/Seoul")

    nav("photos"); pg.wait_for_timeout(1400)
    chk("내 사진" in V() and pg.locator(".pcard20 img").count() >= 10, "v20 photos decrypted & grid rendered")
    chk(pg.locator(".mstrip20 .mpill20").count() >= 3, "v20 photos month timeline pills")
    chk(pg.locator("#photo_up20").count() == 1, "v20 on-device photo uploader present")
    tap(pg.locator(".pcard20").first); pg.wait_for_timeout(300)
    chk(pg.locator(".modal20").count() == 1, "v20 photo lightbox opens")
    tap(pg.locator("button[data-act='photoclose']")); pg.wait_for_timeout(200)

    nav("memory"); pg.wait_for_timeout(500)
    chk("Grok 기억" in V() and pg.locator(".tcloud20 .tchip20").count() >= 6, "v20 memory panel + topic cloud")
    chk(pg.locator(".tl20-item").count() >= 5, "v20 memory bot timeline")
    chk(pg.locator("#grok_up20").count() == 1, "v20 grok.com export uploader present")
    tap(pg.locator("[data-act^='membot:']").nth(1)); pg.wait_for_timeout(200)
    tap(pg.locator("[data-act='membot:all']")); pg.wait_for_timeout(200)

    nav("jarvis"); pg.fill("#askq", "내 목표 뭐야?"); tap(pg.locator("button[data-act='askgo']")); pg.wait_for_timeout(300)
    chk("목표" in V() or "경제적" in V(), "v20 assistant cites grok memory")

    for rt20 in ["docs20", "mailstats20", "xprof", "dday19", "wealth"]:
        nav(rt20); good("v20:" + rt20)

    # Bottom overlap & >=48px target check at 390x844 and 360x740
    def check_overlap(page, label):
        for rt in ["home", "wealth", "life", "world", "play", "jarvis", "all", "globe", "photos", "memory", "docs20", "mailstats20", "places22", "wrapped22", "wx", "usage24"]:
            page.evaluate(f"location.hash={rt!r}"); page.wait_for_timeout(240)
            page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); page.wait_for_timeout(120)
            r = page.evaluate("""()=>{
              const rect = el => { const b = el.getBoundingClientRect(); return {w:b.width,h:b.height,left:b.left,right:b.right,top:b.top,bottom:b.bottom}; };
              const tabs = rect(document.getElementById('tabs'));
              const cmd = rect(document.getElementById('cmd'));
              const fab = rect(document.getElementById('fab'));
              const tabBtns = [...document.querySelectorAll('#tabs button')].map(rect);
              const cmdBtns = [...document.querySelectorAll('#cmd select,#cmd input,#cmd button')].map(rect);
              const vKids = [...document.querySelectorAll('#v > * > *, #v > *')].filter(el=>{const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&el.getBoundingClientRect().height>0});
              const lastBottom = Math.max(...vKids.map(e=>e.getBoundingClientRect().bottom));
              return {vw:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth,tabs,cmd,fab,tabBtns,cmdBtns,lastBottom};
            }""")
            ov = lambda a,b: not (a["right"]<=b["left"]+0.5 or b["right"]<=a["left"]+0.5 or a["bottom"]<=b["top"]+0.5 or b["bottom"]<=a["top"]+0.5)
            chk(not ov(r["tabs"], r["cmd"]), f"{label} {rt} tabs vs cmd no overlap")
            chk(not ov(r["fab"], r["cmd"]) and not ov(r["fab"], r["tabs"]), f"{label} {rt} fab clear")
            chk(r["lastBottom"] <= r["cmd"]["top"] + 0.5, f"{label} {rt} content clear of cmd ({r['lastBottom']:.0f}<={r['cmd']['top']:.0f})")
            chk(r["sw"] <= r["vw"] + 1, f"{label} {rt} no horiz overflow ({r['sw']}<={r['vw']})")
            chk(min(x["h"] for x in r["tabBtns"]) >= 48 and min(x["w"] for x in r["tabBtns"]) >= 48, f"{label} {rt} tab >=48px")
            chk(min(x["h"] for x in r["cmdBtns"]) >= 48, f"{label} {rt} cmd >=48px")

    # ===== v22 위치 히스토리 · 월간 랩 · 지도 업그레이드 =====
    nav("places22"); pg.wait_for_timeout(1500)
    chk(pg.locator(".lhhero22").count()==1 and pg.locator(".top22 li").count()>=3, "v22 history hero + top places")
    chk(pg.locator("#map22_hero.leaflet-container").count()==1, "v22 history hero map mounted")
    chk(pg.locator(".ins22 .in22").count()>=3, "v22 location insights")
    tap(pg.locator("[data-act='per22:90']")); pg.wait_for_timeout(500)
    chk("on" in (pg.locator("[data-act='per22:90']").get_attribute("class") or ""), "v22 period 90d on")
    tap(pg.locator("[data-act='per22:all']")); pg.wait_for_timeout(500)
    n0=pg.locator(".tlm22").count(); tm=pg.locator("[data-act='tlmore22']")
    if tm.count(): tap(tm); pg.wait_for_timeout(500); chk(pg.locator(".tlm22").count()>n0, "v22 timeline more")
    chk(pg.locator("#tlfile22").count()==1 and pg.locator("[data-act='rec22']").count()==1, "v22 timeline import + record buttons")
    r=pg.evaluate("""(()=>{const o=parseTimeline22({semanticSegments:[{startTime:'2026-11-01T10:00:00-05:00',endTime:'2026-11-01T11:30:00-05:00',visit:{topCandidate:{placeLocation:{latLng:'30.5°, -97.8°'},semanticType:'UNKNOWN'}}},{startTime:'2026-11-01T12:00:00-05:00',endTime:'2026-11-01T12:30:00-05:00',activity:{start:{latLng:'30.5°, -97.8°'},end:{latLng:'30.3°, -97.7°'},distanceMeters:25000}}]});const t=parseTimeline22({timelineObjects:[{placeVisit:{location:{latitudeE7:302672000,longitudeE7:-977431000,name:'Test'},duration:{startTimestamp:'2026-10-01T10:00:00Z',endTimestamp:'2026-10-01T11:00:00Z'}}}]});return [o.events.length,o.moves.length,o.events[0].dur,t.events.length,t.events[0].name]})()""")
    chk(r[0]==1 and r[1]==1 and r[2]==90 and r[3]==1 and r[4]=="Test", f"v22 timeline parser {r}")
    tap(pg.locator(".wrapc22")); pg.wait_for_timeout(800)
    chk(H().startswith("wrapped22") and pg.locator(".wcard22").count()>=4, "v22 wrapped cards")
    mb=pg.locator(".wrm22 .mpill20"); 
    if mb.count()>1: tap(mb.nth(1)); pg.wait_for_timeout(600); chk(pg.locator(".wcard22").count()>=3 and "on" in (pg.locator(".wrm22 .mpill20").nth(1).get_attribute("class") or ""), "v22 wrapped month switch")
    nav("globe"); pg.wait_for_timeout(1500)
    tap(pg.locator("[data-act='maplayer:hist']")); pg.wait_for_timeout(1200)
    chk("on" in (pg.locator("[data-act='maplayer:hist']").get_attribute("class") or ""), "v22 history layer on")
    chk(pg.locator("#map20_main .dot22, #map20_main .cl22").count()>=3, "v22 clustered history markers")
    tap(pg.locator("[data-act='mapheat22']")); pg.wait_for_timeout(600)
    chk(pg.locator("#map20_main canvas.leaflet-heatmap-layer").count()==1, "v22 heatmap layer on")
    tap(pg.locator("[data-act='mapheat22']")); pg.wait_for_timeout(400)
    chk(pg.locator("#map20_main canvas.leaflet-heatmap-layer").count()==0, "v22 heatmap off")
    tap(pg.locator("[data-act='mapplay22']")); pg.wait_for_timeout(1000)
    chk(pg.locator("#playhud22:not([hidden])").count()==1, "v22 route playback hud")
    pg.locator("[data-act='mapplay22']").tap(force=True); pg.wait_for_timeout(400)
    chk(pg.locator("#playhud22[hidden]").count()==1, "v22 playback stop")
    lab0=pg.locator("#rnglab22").inner_text()
    pg.evaluate("(()=>{const a=document.getElementById('rng22a');a.value=String(Math.max(0,+a.value-3));a.dispatchEvent(new Event('input'));a.dispatchEvent(new Event('change'))})()"); pg.wait_for_timeout(600)
    chk(pg.locator("#rnglab22").inner_text()!=lab0, "v22 date range slider")
    tap(pg.locator("[data-act='mapfit22']")); pg.wait_for_timeout(900)
    mk=pg.locator("#map20_main .leaflet-marker-icon:has(.dot22)").first
    if mk.count():
        mk.tap(force=True); pg.wait_for_timeout(700); chk(pg.locator(".pop22 .pp22, .pop22").count()>=1, "v22 marker popup")
    tap(pg.locator("[data-act='maplayer:all']")); pg.wait_for_timeout(500)
    nav("home"); pg.wait_for_timeout(1200)
    chk(pg.locator(".loc22 .lochip22").count()==1, "v22 home location tile")
    tap(pg.locator(".loc22 .lochip22")); pg.wait_for_timeout(800)
    chk(H()=="places22", "v22 home tile opens history")
    chk(pg.evaluate("(document.getElementById('ver21')||{}).textContent")=="v26", "v26 version badge")
    # ---- v23: 날씨 화면 · 날씨 레이어 · 이동 vs 사진 · 실시간 기록 ----
    try:
        ctx.grant_permissions(["geolocation"]); ctx.set_geolocation({"latitude": 30.521, "longitude": -97.79, "accuracy": 35})
    except Exception as e: print("geo perm:", e)
    nav("wx"); pg.wait_for_timeout(500)
    try: pg.wait_for_selector(".wxbig23", timeout=15000)
    except Exception: pass
    chk(pg.locator(".wxbig23").count()==1, "v23 current weather hero")
    chk(pg.locator(".wxd23").count()==6, "v23 weather detail tiles")
    chk(pg.locator(".wxh1").count()>=20, "v23 hourly strip")
    chk(pg.locator(".wxdy23").count()==7, "v23 7-day forecast")
    chk(pg.locator(".wxchips23 [data-act^='wxk23:map23_wx|']").count()==8, "v23 weather layer chips")
    for k in ["radar","sat","cloud","temp","precip","wind","bolt","aqi"]:
        tap(pg.locator(f"[data-act='wxk23:map23_wx|{k}']")); pg.wait_for_timeout(300)
        okk=False
        for _ in range(30):
            st=pg.evaluate("""(()=>{const m=_maps20.map23_wx,s=m&&m._wx23;if(!s)return null;const im=[...m.getPane('wx23').querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth>0).length;return [s.kind,im]})()""")
            if st and st[0]==k and st[1]>0: okk=True; break
            pg.wait_for_timeout(400)
        chk(okk, f"v23 weather layer {k} renders: {st}")
        chk("on" in (pg.locator(f"[data-act='wxk23:map23_wx|{k}']").get_attribute("class") or ""), f"v23 chip {k} active")
    tap(pg.locator("[data-act='wxk23:map23_wx|radar']")); pg.wait_for_timeout(1500)
    chk(pg.locator("#map23_wx_hud .wxlg23").count()==1, "v23 weather legend")
    chk(pg.locator("#map23_wx_hud .wxop23 input").count()==1, "v23 opacity slider")
    if pg.locator("#map23_wx_hud .wxpl23").count():
        tap(pg.locator("#map23_wx_hud .wxpl23")); pg.wait_for_timeout(700)
        chk(pg.evaluate("!!_maps20.map23_wx._wx23.timer"), "v23 radar play")
        tap(pg.locator("#map23_wx_hud .wxpl23")); pg.wait_for_timeout(300)
        chk(pg.evaluate("!_maps20.map23_wx._wx23.timer"), "v23 radar pause")
    else: chk(False, "v23 radar timeline")
    tap(pg.locator(".wxfsb23")); pg.wait_for_timeout(500)
    chk(pg.locator(".wxmw23.fs23").count()==1, "v23 weather fullscreen")
    tap(pg.locator(".wxfsb23")); pg.wait_for_timeout(400)
    chk(pg.locator(".wxmw23.fs23").count()==0, "v23 fullscreen close")
    tap(pg.locator("[data-act='wxhere23']")); pg.wait_for_timeout(2500)
    chk("현재 위치" in pg.locator(".wxpill23").inner_text(), "v23 weather current location")
    tap(pg.locator("[data-act='wxhome23']")); pg.wait_for_timeout(1200)
    nav("globe"); pg.wait_for_timeout(1200)
    tap(pg.locator("[data-act='maplayer:moves']")); pg.wait_for_timeout(2000)
    chk(pg.locator("#mvhud23 .mvt23").count()==5, "v23 moves legend toggles")
    chk(pg.evaluate("((_maps20.map20_main||{})._mvsum23||{}).trips>=1"), "v23 trip routes drawn")
    chk(pg.locator("#map20_main .stop23").count()>=1 and pg.locator("#map20_main .arw23").count()>=1, "v23 numbered stops + arrows")
    chk(pg.locator("#map20_main .cam23, #map20_main .cl23p").count()>=1, "v23 camera photo pins")
    chk(pg.locator(".mvrng23 .rng22").count()==1 and pg.locator("#map20_wrap .rng22").count()==0, "v23 range slider moved below map")
    tap(pg.locator("[data-act='mvt23:photo']")); pg.wait_for_timeout(600)
    chk(pg.locator("#map20_main .cam23, #map20_main .cl23p").count()==0, "v23 photo toggle off")
    tap(pg.locator("[data-act='mvt23:photo']")); pg.wait_for_timeout(600)
    tap(pg.locator("[data-act='mvm23:day']")); pg.wait_for_timeout(900)
    chk(pg.locator("#mvhud23 .mvday23").count()==1, "v23 day route mode")
    tap(pg.locator("[data-act='mvm23:trip']")); pg.wait_for_timeout(600)
    tap(pg.locator("[data-act='wxsheet23']").first); pg.wait_for_timeout(500)
    chk(pg.locator(".wxsheet23.open").count()==1, "v23 map weather sheet opens")
    tap(pg.locator("[data-act='wxk23:map20_main|temp']")); pg.wait_for_timeout(2500)
    chk(pg.evaluate("((_maps20.map20_main||{})._wx23||{}).kind")=="temp" and pg.locator(".wxsheet23.open").count()==0, "v23 weather layer on main map")
    tap(pg.locator("#map20_main_hud .wxx23")); pg.wait_for_timeout(500)
    chk(pg.evaluate("!(_maps20.map20_main||{})._wx23"), "v23 weather layer off")
    tap(pg.locator("[data-act='maplocate']").first); pg.wait_for_timeout(2500)
    chk(pg.evaluate("!!(_maps20.map20_main||{})._me23"), "v23 my location with accuracy circle")
    tap(pg.locator("[data-act='maplayer:all']")); pg.wait_for_timeout(500)
    nav("places22"); pg.wait_for_timeout(1000)
    chk(pg.locator(".live23c").count()==1 and pg.locator(".mvstrip23 .mvb23").count()==2, "v23 history live card + map buttons")
    tap(pg.locator(".live23c [data-act='live23']")); pg.wait_for_timeout(1500)
    chk(pg.evaluate("document.documentElement.classList.contains('live23')"), "v23 live tracking starts")
    tap(pg.locator(".live23c [data-act='live23']")); pg.wait_for_timeout(800)
    chk(not pg.evaluate("document.documentElement.classList.contains('live23')"), "v23 live tracking stops")
    nav("wrapped22"); pg.wait_for_timeout(900)
    chk(pg.locator("[data-act^='mvmonth23:']").count()==1, "v23 wrapped route-map button")
    # ---- v24: 그록 · 그록봇 사용량 ----
    nav("home"); pg.wait_for_timeout(1200)
    chk(pg.locator(".use24h").count()==1, "v24 home usage tile")
    chk(pg.locator(".use24h .hr24").count()==2 and "%" in pg.locator(".use24h").inner_text(), "v24 home tile two services with %")
    tap(pg.locator(".use24h")); pg.wait_for_timeout(1000)
    chk(H()=="usage24", "v24 home tile opens usage view")
    chk(pg.locator(".uhero24 .rg24").count()==1 and "%" in pg.locator(".uhp24").inner_text(), "v24 usage hero ring")
    chk(pg.locator(".sv24").count()==2, "v24 two service cards")
    chk(pg.locator(".sv24.s0 .bar24 i").count()==1 and pg.locator(".sv24.s0 .tg24.auto").count()==1, "v24 Grok Bot auto progress bar")
    chk(pg.locator(".ch24 .b24.s0").count()>=1, "v24 daily bar chart")
    chk(pg.locator(".ch24 .cu25").count()>=1, "v25 cumulative usage line")
    chk(pg.locator(".ch24 .al25").count()>=1, "v25 cumulative allowance line")
    chk(pg.locator(".ch24 .al25f").count()>=1, "v25 future allowance is dashed")
    chk("누적 사용량" in pg.locator(".uc26b .lg25, .lg25").first.inner_text() and "누적 한도" in pg.locator(".uc26b .lg25, .lg25").first.inner_text(), "v25 chart legend")
    chk(pg.locator(".gap25").count()>=1 and "한도 대비" in pg.locator(".uc26b .gap25, .gap25").first.inner_text(), "v25 over/under pace chip")
    chk(pg.locator(".tb25 tbody tr").count()>=7 and pg.locator(".tb25 thead").inner_text().find("누적 한도")>=0, "v25 table has cumulative allowance")
    chk(pg.locator(".tb24 tbody tr").count()>=7, "v24 daily table covers the week")
    chk("리셋" in pg.locator(".uhero24").inner_text(), "v24 reset countdown")
    chk(pg.locator(".sv24.s1 .tg24.auto").count()==1 and "6%" in pg.locator(".sv24.s1").inner_text(), "v26 Grok auto 6% from grok.com")
    chk("Grok Build" in pg.locator(".sv24.s1").inner_text(), "v26 Grok breakdown")
    chk("grok.com" in pg.locator(".sv24.s1").inner_text(), "v26 Grok source labeled")
    chk(pg.locator(".uc26g .cu25").count()>=1 and pg.locator(".uc26g .al25").count()>=1, "v26 Grok own cumulative lines")
    chk(pg.locator(".uc26g .al25f").count()>=1, "v26 Grok future allowance dashed")
    chk("추정" in pg.locator(".uc26g").inner_text(), "v26 Grok derived days labeled 추정")
    chk(pg.locator(".uc26b .cu25").count()>=1, "v26 Grok Bot chart still present")
    chk(pg.locator(".gm24 .tg24.man").count()==1 and ("예비" in pg.locator(".gm24").inner_text() or "36시간" in pg.locator(".gm24").inner_text()), "v26 manual input is fallback")
    if pg.locator("#gm24w").count()==0: tap(pg.locator("[data-act='gman24open']").first); pg.wait_for_timeout(500)
    pg.fill("#gm24w", "31"); 
    if pg.locator("#gm24 .gd24 input").count(): pg.locator("#gm24 .gd24 input").last.fill("12")
    tap(pg.locator("[data-act='gman24save']")); pg.wait_for_timeout(1500)
    chk("6%" in pg.locator(".sv24.s1").inner_text() and "31%" not in pg.locator(".sv24.s1").inner_text(), "v26 fresh snapshot wins over manual")
    chk(pg.locator(".sv24.s1 .tg24.auto").count()==1, "v26 still auto after manual save")
    pg.reload(); pg.wait_for_timeout(1500)
    if pg.locator("#pw").count() and pg.locator("#pw").is_visible():
        pg.fill("#pw", PW); pg.click("#lf button"); pg.wait_for_timeout(3000)
    nav("usage24"); pg.wait_for_timeout(2500)
    chk("6%" in pg.locator(".sv24.s1").inner_text() and pg.locator(".sv24.s1 .tg24.auto").count()==1, "v26 Grok auto persists after reload")
    tap(pg.locator("[data-act='gman24open']").first); pg.wait_for_timeout(500)
    if pg.locator("[data-act='gman24del']").count():
        pg.once("dialog", lambda d: d.accept())
        tap(pg.locator("[data-act='gman24del']")); pg.wait_for_timeout(1200)
    chk(pg.locator(".sv24.s1.empty").count()==0 and "6%" in pg.locator(".sv24.s1").inner_text(), "v26 Grok stays auto after manual delete")

    check_overlap(pg, "390x844")
    c360 = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True, is_mobile=True, reduced_motion="reduce")
    p360 = c360.new_page(); p360.on("pageerror", lambda e: errs.append(str(e))); p360.set_default_timeout(4000)
    p360.goto(URL); p360.wait_for_timeout(500); p360.fill("#pw", PW); p360.click("#lf button"); p360.wait_for_selector(".home18", timeout=15000)
    check_overlap(p360, "360x740")
    c360.close()

    # reduced motion: no throw
    nav("home")
    chk(not errs, "no page errors before stale: "+str(errs)[:160] if errs else "ok")
    nav("home")
    pg.evaluate("D.collectedAt='2026-10-01T00:00-05:00';render()");pg.wait_for_timeout(200)
    chk(pg.locator(".stale").count()==1 and "JARVIS 업데이트" in pg.locator(".stale").inner_text(),"stale banner when data old")
    pg.evaluate("location.hash='home'");pg.wait_for_timeout(200)
    chk(not errs,f"page errors {errs}")
    b.close()
print(f"tap-test[{ENGINE}]: {ok} passed, {len(fail)} failed");[print(" FAIL",f) for f in fail[:40]]
sys.exit(1 if fail else 0)
