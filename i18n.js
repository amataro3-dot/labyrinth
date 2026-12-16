/* 言語(日本語・English・한국어)。main.js が最初に読む(import)。Party-Arcade の i18n.js と同じ決まり。
   - 画面の文字は T("日本語の文")。下の辞書 I18N に [英語, 韓国語] を書く。辞書にない文は日本語のまま出る。
   - {n} などは T("壁{n}枚",{n:10}) のように置きかえる。
   - 名前のあとの「さん」は SAN(名前)(英語はなし、韓国語は「님」)。
   - Firebase に入っているログの文(昔からの日本語)は、見るときに main.js の lgc() で各自の言語にする。
     ログの形は変えていないので、古い版の人と同じ部屋で遊んでも大丈夫。
   - index.html の文字は、起動したときに applyStatic() で置きかえる。
   - 選んだ言語は localStorage の muddys-lang(全ゲーム共通)。URL の ?lang=en などが優先。 */

export const LANGS = ["ja", "en", "ko"];
const LANG_NAMES = { ja: "日本語", en: "English", ko: "한국어" };
export const LANG = (() => {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) { localStorage.setItem("muddys-lang", q); return q; }
  } catch (e) { }
  try { const s = localStorage.getItem("muddys-lang"); if (LANGS.includes(s)) return s; } catch (e) { }
  const n = String(navigator.language || "").toLowerCase();
  return n.startsWith("ko") ? "ko" : n.startsWith("ja") ? "ja" : "en";
})();
document.documentElement.lang = LANG;

export function T(ja, vars) {
  const e = I18N[ja];
  let s = LANG === "ja" || !e ? ja : (e[LANG === "en" ? 0 : 1] ?? ja);
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return s;
}
export const SAN = n => n + (LANG === "ja" ? "さん" : LANG === "ko" ? "님" : "");
/* サイトへのリンク(英語・韓国語は /en/ /ko/ のページ) */
export const sitePath = p => (LANG !== "ja" ? "/" + LANG + p : p);

/* 最初の画面の右上、言語のふせん「日本語 / English / 한국어」(style.css の .langs)。押したら、なまえを覚えてから読みこみ直す */
export function langSwitch(box, saveName) {
  const d = document.createElement("div");
  d.className = "langs";
  d.innerHTML = LANGS.map(l => `<button data-lang="${l}" class="${l === LANG ? "on" : ""}">${LANG_NAMES[l]}</button>`).join("");
  d.onclick = e => {
    const l = e.target.dataset?.lang; if (!l || l === LANG) return;
    try { saveName(); localStorage.setItem("muddys-lang", l); } catch (x) { }
    const u = new URL(location.href); u.searchParams.delete("lang"); location.href = u.toString();
  };
  box.prepend(d);
}

/* index.html の文字(ボタン・説明・選択肢・入力欄のヒント)を置きかえる */
export function applyStatic(root) {
  if (LANG === "ja") return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  nodes.forEach(n => { const k = n.nodeValue.trim(); if (k && I18N[k]) n.nodeValue = n.nodeValue.replace(k, T(k)); });
  root.querySelectorAll("[placeholder]").forEach(e => { const k = e.getAttribute("placeholder"); if (I18N[k]) e.setAttribute("placeholder", T(k)); });
  root.querySelectorAll("a[href^='/']").forEach(a => { const h = a.getAttribute("href"); if (h === "/" || h.endsWith(".html")) a.setAttribute("href", sitePath(h)); });
}

const I18N = {
  // --- ノート風の画面(v=28) ---
  "見えない壁の迷路で、頭脳戦!": ["A battle of wits in a maze of hidden walls!", "보이지 않는 벽의 미로에서 두뇌 싸움!"],
  "ルームID": ["Room ID", "방 ID"],
  "4けたの数字": ["4 digits", "4자리 숫자"],
  "ひとりで練習": ["Practice alone", "혼자 연습하기"],
  // 英語の「枚」はなし(見えない字を1つ入れてある)
  "枚": ["​", "개"],
  "強さ": ["Level", "난이도"],
  "ルーム": ["Room", "방"],
  "ゲームをやめる": ["Quit game", "게임 그만하기"],
  "自分の迷路をつくる": ["Build your maze", "나의 미로 만들기"],
  "チームで迷路をつくる": ["Build your team's maze", "팀으로 미로 만들기"],
  "準備完了!": ["Ready!", "준비 완료!"],
  "S・G・壁{n}枚を決めてね": ["Place S, G and {n} walls", "S·G·벽 {n}개를 정해 주세요"],
  "ゴールまで行けるか、自動でたしかめます": ["We'll check that the goal can be reached", "골까지 갈 수 있는지 자동으로 확인해요"],
  "スタート(S)にするマスをタップ": ["Tap a square for the start (S)", "스타트(S)로 할 칸을 탭하세요"],
  "ゴール(G)にするマスをタップ": ["Tap a square for the goal (G)", "골(G)로 할 칸을 탭하세요"],
  "あと{n}枚。マスとマスのあいだをタップして壁を置く": ["{n} left. Tap between squares to place a wall", "{n}개 남음. 칸과 칸 사이를 탭해서 벽을 놓으세요"],
  "S と G も決めてね": ["Place S and G too", "S와 G도 정해 주세요"],
  "相手の迷路": ["Opponent's maze", "상대의 미로"],
  "自分の迷路": ["Your maze", "나의 미로"],
  "{n}の迷路": ["{n}'s maze", "{n}의 미로"],
  "あなたの番": ["Your turn", "내 차례"],
  "{n}の番": ["{n}'s turn", "{n} 차례"],
  "{n}のラストターン": ["{n}'s last turn", "{n}의 라스트 턴"],
  "待機中": ["Waiting", "대기 중"],
  "相手は待機中": ["Opponent is waiting", "상대는 대기 중"],
  "となりのマスをタップ": ["tap a square next to you", "옆 칸을 탭하세요"],
  "進めた": ["Moved", "이동"],
  "壁!": ["Wall!", "벽!"],
  "はじめ: {a} 先攻・{b} 後攻": ["Start: {a} first, {b} second", "시작: {a} 선공·{b} 후공"],
  "はじめ: {a} 先攻": ["Start: {a} first", "시작: {a} 선공"],
  "はじめ: 出題者 {n}": ["Start: maze maker {n}", "시작: 출제자 {n}"],
  "{n} ゴール!": ["{n} reached the goal!", "{n} 골인!"],
  "{n} の勝ち!": ["{n} wins!", "{n} 승리!"],
  "引き分け!": ["Draw!", "무승부!"],
  "サドンデス!!!": ["SUDDEN DEATH!!!", "서든데스!!!"],
  "壁の公開": ["Walls revealed", "벽 공개"],
  "{n}周目": ["Round {n}", "{n}바퀴째"],
  "当たり:": ["Hit:", "적중:"],
  "{n} のボーナスウォール命中 🪙+2": ["{n}'s Bonus Wall hit 🪙+2", "{n}의 보너스 월 명중 🪙+2"],
  "マルチ・出題者 {n}": ["Multi, maze maker {n}", "멀티·출제자 {n}"],
  "タップで次へ": ["Tap to continue", "탭하면 다음으로"],
  "ゴール!!": ["GOAL!!", "골인!!"],
  "{n}<small>の</small><br>ターン!!": ["{n}<small>'s</small><br>TURN!!", "{n}<small>의</small><br>턴!!"],
  "{n}<small>の</small><br>ラストターン!!": ["{n}<small>'s</small><br>LAST TURN!!", "{n}<small>의</small><br>라스트 턴!!"],
  "あなたは<em>先攻</em>です!": ["You go <em>first</em>!", "당신은 <em>선공</em>!"],
  "あなたは<em>後攻</em>です!": ["You go <em>second</em>!", "당신은 <em>후공</em>!"],
  "あなたのチームは<em>先攻</em>です!": ["Your team goes <em>first</em>!", "당신 팀은 <em>선공</em>!"],
  "あなたのチームは<em>後攻</em>です!": ["Your team goes <em>second</em>!", "당신 팀은 <em>후공</em>!"],
  "あなたは<em>{n}番目</em>です!": ["You are <em>#{n}</em>!", "당신은 <em>{n}번째</em>!"],
  "{n}、<br>ゴールできなかったら負け!": ["{n},<br>reach the goal or you lose!", "{n},<br>골인하지 못하면 패배!"],
  "{n}<br>の勝ち!!": ["{n}<br>wins!!", "{n}<br>승리!!"],
  "引き分け!!": ["DRAW!!", "무승부!!"],

  // ロビー・待つ画面・観戦・ダブルス・マルチ
  "メンバー": ["Members", "멤버"],
  "あいています": ["Open", "비어 있음"],
  "挑戦者": ["Challengers", "도전자"],
  "設定(管理者)": ["Settings (host)", "설정 (방장)"],
  "いまの設定": ["Current settings", "현재 설정"],
  "形式": ["Format", "형식"],
  "リーグ(シングル)": ["League (Single)", "리그 (싱글)"],
  "リーグ(ダブルス)": ["League (Doubles)", "리그 (복식)"],
  "周": ["Rounds", "바퀴"],
  "周まで": ["max", "까지"],
  "ボーナスウォール(コインバトルのときだけ)": ["Bonus Wall (Coin Battle only)", "보너스 월 (코인 배틀일 때만)"],
  "チーム{t}": ["Team {t}", "팀 {t}"],
  "担当": ["setter", "담당"],
  "番": ["Turn", "차례"],
  "まだ決定前": ["Not set yet", "아직 결정 전"],
  "決定ずみ": ["Set", "결정 완료"],
  "えらんでいます…": ["Choosing…", "고르는 중…"],
  "まだ": ["Not yet", "아직"],
  "あなたは {x} 担当。マスをタップして「決定」": ["You place {x}. Tap a square, then \"OK\"", "당신은 {x} 담당. 칸을 탭하고 「결정」"],
  "あなたの番! 壁を1枚置いて「決定」": ["Your turn! Place a wall, then \"OK\"", "내 차례! 벽을 1개 놓고 「결정」"],
  "{p}が壁を置いています…": ["{p} is placing a wall…", "{p} 님이 벽을 놓고 있어요…"],
  "壁が全部置けました。「準備完了」を押してね": ["All walls are placed. Tap \"Ready\"", "벽을 다 놓았어요. 「준비 완료」를 눌러 주세요"],
  "「決定」を押すまでは、えらびなおせます": ["You can change it until you tap \"OK\"", "「결정」을 누르기 전까지 다시 고를 수 있어요"],
  "「決定」を押すまでは、置きなおせます": ["You can move it until you tap \"OK\"", "「결정」을 누르기 전까지 다시 놓을 수 있어요"],
  "{p}が「決定」すると、あなたの番です": ["Your turn comes after {p} taps \"OK\"", "{p} 님이 「결정」하면 내 차례예요"],
  "2人とも押したら、チームの準備完了です": ["Your team is ready when both of you tap it", "두 명 모두 누르면 팀 준비 완료예요"],
  "もうすぐはじまります": ["Starting soon", "곧 시작해요"],
  "出題者が迷路をつくっています": ["The maze maker is building the maze", "출제자가 미로를 만들고 있어요"],
  "チームの相手の「準備完了」を待っています": ["Waiting for your partner to tap \"Ready\"", "팀 동료가 「준비 완료」를 누르기를 기다려요"],
  "相手が迷路をつくり終わるのを待っています": ["Waiting for your opponent to finish the maze", "상대가 미로를 다 만들기를 기다려요"],
  "あと1人…": ["1 more…", "1명 남음…"],
  "つくっています…": ["Building…", "만드는 중…"],
  "ひみつ": ["SECRET", "비밀"],
  "🪙 どちらに賭ける?": ["🪙 Who will win?", "🪙 누구에게 걸까요?"],
  "コインが0枚なので賭けられません": ["You have 0 coins, so you can't bet", "코인이 0개라서 걸 수 없어요"],
  "1枚賭けます。": ["You bet 1 coin. ", "1개를 걸어요. "],
  "全員の壁ができるまで変えられます": ["You can change it until all mazes are built", "모두의 벽이 완성될 때까지 바꿀 수 있어요"],
  "ゲームが始まるまで変えられます": ["You can change it until the game starts", "게임이 시작될 때까지 바꿀 수 있어요"],
  "票 {a} {x}・{b} {y}・引き分け {z}": ["Votes: {a} {x} · {b} {y} · Draw {z}", "표 {a} {x}·{b} {y}·무승부 {z}"],
  "あなた:": ["You: ", "나: "],
  "ボーナスウォールを選ぼう": ["Pick a Bonus Wall", "보너스 월을 고르자"],
  "当たりそうな壁を1枚タップ": ["Tap a wall they might hit", "부딪힐 것 같은 벽을 1개 탭"],
  "その壁にぶつかったら 🪙+2": ["If they hit it, you get 🪙+2", "그 벽에 부딪히면 🪙+2"],
  "決まりました!": ["Picked!", "정했어요!"],
  "ほかの人を待っています…": ["Waiting for the others…", "다른 사람을 기다려요…"],
  "もうすぐ対戦がはじまります": ["The match starts soon", "곧 대전이 시작돼요"],
  "ボーナスウォールを": ["Picking a", "보너스 월을"],
  "選んでいます…": ["Bonus Wall…", "고르고 있어요…"],
  "その壁にぶつかると、観戦者に 🪙+2": ["Hit that wall and the spectator gets 🪙+2", "그 벽에 부딪히면 관전자에게 🪙+2"],
  "観戦中(あなた: {n})": ["Watching (you: {n})", "관전 중 (나: {n})"],
  "マルチ・出題者(あなた)": ["Multi, maze maker (you)", "멀티·출제자 (나)"],
  "マルチ・挑戦者": ["Multi, challenger", "멀티·도전자"],
  "あと{n}マス進めます": ["moves left: {n}", "{n}칸 더 갈 수 있어요"],
  "<b>{r}</b> 周目 / {l}": ["Round <b>{r}</b> / {l}", "<b>{r}</b> 바퀴째 / {l}"],
  "この周で終わり": ["Last round", "이번 바퀴가 끝"],
  "結果": ["Results", "결과"],
  "マルチ・{n}周目で終わり": ["Multi, ended in round {n}", "멀티·{n}바퀴째에 종료"],
  "<b>{n}</b>位": ["#<b>{n}</b>", "<b>{n}</b>위"],
  "ゴールならず": ["No goal", "골인 실패"],
  "{n}周、だれもゴールできませんでした": ["Nobody reached the goal in {n} rounds", "{n}바퀴 동안 아무도 골인하지 못했어요"],
  "最初の画面に戻る": ["Back to start", "첫 화면으로"],

  // --- index.html ---
  "なまえ": ["Name", "이름"],
  "ルームを作成": ["Create a room", "방 만들기"],
  "入室": ["Join", "입장"],
  "よわい": ["Easy", "약함"],
  "ふつう": ["Normal", "보통"],
  "つよい": ["Hard", "강함"],
  "コンピューター戦": ["vs. Computer", "컴퓨터 대전"],
  "Muddy's Games トップ": ["Muddy's Games home", "Muddy's Games 홈"],
  "プライバシーポリシー": ["Privacy policy", "개인정보 처리방침"],
  /* 最初の画面の説明(2026-11-25。AdSense 審査のため) */
  "Labyrinth .VS とは": ["What is Labyrinth .VS?", "Labyrinth .VS란?"],
  "見えない壁をしかけた6×6の迷路で対戦する頭脳戦です。ぶつかった壁を覚えて、相手の迷路の作り方を読み、先にゴールしたほうの勝ち。2〜8人で遊べるほか、コンピューター戦でひとりでもルールを覚えられます。": ["A battle of wits in a 6×6 maze with hidden walls. Remember the walls you bump into, read how your opponent built their maze, and be the first to reach the goal. Play with 2–8 people, or learn the rules on your own against the computer.", "보이지 않는 벽을 설치한 6×6 미로에서 겨루는 두뇌 게임입니다. 부딪힌 벽을 기억하고 상대가 미로를 만든 방식을 읽어, 먼저 골인하는 쪽이 이깁니다. 2~8명이 함께 즐길 수 있고, 컴퓨터 대전으로 혼자서도 규칙을 익힐 수 있습니다."],
  "📖 遊び方を見る →": ["📖 How to play →", "📖 게임 방법 보기 →"],
  "対戦する": ["Play", "대전하기"],
  "対戦をやめる": ["Stop playing", "대전 그만하기"],
  "出題者になる": ["Be the maze maker", "출제자 하기"],
  "参加する": ["Join in", "참가하기"],
  "やめる": ["Cancel", "그만하기"],
  "フロアで同時に進める": ["Play matches on floors at the same time", "플로어에서 동시에 진행"],
  "試合数": ["Matches", "경기 수"],
  "観戦にする": ["Watch instead", "관전하기"],
  "大会を始める": ["Start the tournament", "대회 시작"],
  "大会": ["Event", "대회"],
  "通常対戦": ["Normal match", "일반 대전"],
  "トーナメント": ["Tournament", "토너먼트"],
  "公式戦": ["Official match", "공식전"],
  "壁の枚数": ["Walls", "벽 개수"],
  "観戦者に壁を見せる": ["Show walls to spectators", "관전자에게 벽 보여 주기"],
  "コインバトル": ["Coin Battle", "코인 배틀"],
  "ボーナスウォール": ["Bonus Wall", "보너스 월"],
  "シングル": ["Single", "싱글"],
  "ダブルス": ["Doubles", "복식"],
  "マルチ": ["Multi", "멀티"],
  "フロア": ["Floors", "플로어"],
  "ゲームスタート": ["Start game", "게임 시작"],
  "壁": ["Wall", "벽"],
  "準備完了": ["Ready", "준비 완료"],
  "決定": ["OK", "결정"],
  "🪙 コインランキング": ["🪙 Coin ranking", "🪙 코인 랭킹"],
  "次の試合の形式を選んでください": ["Choose the format of the next match", "다음 경기 형식을 고르세요"],
  "開始": ["Start", "시작"],
  "大会を終了(ロビーへ)": ["End the event (to lobby)", "대회 종료 (로비로)"],
  "全ログ": ["Full log", "전체 로그"],
  "ロビーに戻る": ["Back to lobby", "로비로"],
  "次へ": ["Next", "다음"],
  "ランダム": ["Random", "랜덤"],
  "ルームを出る": ["Leave room", "방 나가기"],
  "大会表": ["Standings", "대회 표"],
  "閉じる": ["Close", "닫기"],

  // --- 共通のことば ---
  "観戦": ["Watching", "관전"],
  "出題者": ["Maze maker", "출제자"],
  "参加": ["Challenger", "참가"],
  "対戦": ["Player", "대전"],
  "、": [", ", ", "],
  "壁{n}枚": ["{n} walls", "벽 {n}개"],
  "コンピューター": ["Computer", "컴퓨터"],
  "引き分け": ["Draw", "무승부"],
  "なし": ["none", "없음"],
  "オン": ["on", "켜짐"],
  "オフ": ["off", "꺼짐"],
  "あり": ["yes", "있음"],
  "フロア対戦": ["Floors", "플로어 대전"],
  "{f}フロア": ["Floor {f}", "{f} 플로어"],
  "決勝": ["Final", "결승"],
  "準決勝": ["Semifinal", "준결승"],
  "{n}回戦": ["Round {n}", "{n}회전"],
  "不戦勝": ["Bye", "부전승"],
  "(不戦勝)": [" (bye)", " (부전승)"],
  "{n}試合": ["{n} matches", "{n}경기"],
  "総当たり(全部)": ["Round robin (all)", "풀리그 (전부)"],

  // --- タイトル・入室 ---
  "なまえを入力してね": ["Please enter your name", "이름을 입력해 주세요"],
  "ルームが見つかりません": ["Room not found", "방을 찾을 수 없어요"],
  "満員です(最大8人)": ["The room is full (max 8)", "인원이 다 찼어요 (최대 8명)"],
  "その名前は使われています。べつの名前にしてね": ["That name is already taken. Please choose another name", "그 이름은 이미 쓰고 있어요. 다른 이름으로 해 주세요"],
  "ルームが閉じられました": ["The room was closed", "방이 닫혔어요"],
  "相手が退出しました": ["Your opponent left", "상대가 나갔어요"],

  // --- ロビー ---
  "(自分)": [" (you)", " (나)"],
  "そろったフロア:{f}(スタートで同時に始まります)": ["Ready floors: {f} (they all start together)", "준비된 플로어: {f} (시작하면 동시에 시작해요)"],
  "フロアの席を押してね。人がそろったフロアから始まります": ["Tap a floor seat. Floors with enough players will start", "플로어 자리를 눌러 주세요. 인원이 모인 플로어부터 시작해요"],
  "出題者1人と挑戦者2人以上が必要です": ["You need 1 maze maker and 2 or more challengers", "출제자 1명과 도전자 2명 이상이 필요해요"],
  "A1・A2・B1・B2の4人がそろうとスタートできます": ["You can start when A1, A2, B1 and B2 are all filled", "A1·A2·B1·B2 4명이 모이면 시작할 수 있어요"],
  "対戦者を待ってます…": ["Waiting for an opponent…", "상대를 기다리는 중…"],
  "対戦者はまだいません": ["No players yet", "아직 대전자가 없어요"],
  "👀観戦": ["👀Watching", "👀관전"],
  "✔参加": ["✔Playing", "✔참가"],
  "参加者 {n}人(4人以上で開始できます)": ["{n} players (4 or more needed to start)", "참가자 {n}명 (4명 이상이면 시작할 수 있어요)"],
  "参加にする": ["Join instead", "참가하기"],
  "周の上限 {n}": ["Max rounds {n}", "최대 바퀴 {n}"],
  "観戦者の壁表示：": ["Walls shown to spectators: ", "관전자 벽 표시: "],
  "コインバトル：": ["Coin Battle: ", "코인 배틀: "],
  "ボーナスウォール：": ["Bonus Wall: ", "보너스 월: "],
  "マルチは3人以上そろってから選べます": ["Multi can be chosen when 3 or more people are here", "멀티는 3명 이상 모여야 고를 수 있어요"],
  "人がそろったフロアがありません": ["No floor has enough players", "인원이 모인 플로어가 없어요"],
  "同じ名前の人がいるので、コインバトルは始められません": ["Coin Battle can't start because two people have the same name", "같은 이름인 사람이 있어서 코인 배틀을 시작할 수 없어요"],
  "コインが消えますが本当にやめますか？": ["Coins will be reset. Turn off Coin Battle?", "코인이 사라지는데 정말 그만둘까요?"],
  "参加者が4人以上必要です": ["4 or more players are needed", "참가자가 4명 이상 필요해요"],

  // --- 壁づくり ---
  "決定ずみ!相手が{x}を決めるまで待ってね": ["Done! Wait until your partner sets the {x}", "결정 완료! 상대가 {x} 위치를 정할 때까지 기다려 주세요"],
  "ゴール": ["goal", "골"],
  "スタート": ["start", "스타트"],
  "先にマスや壁をタップしてね": ["Tap a square or wall first", "먼저 칸이나 벽을 탭해 주세요"],
  "同じ場所は選べません": ["You can't choose the same place", "같은 곳은 고를 수 없어요"],
  "ゴールへの道がなくなるので、そこには置けません": ["You can't place it there because it would block the way to the goal", "골로 가는 길이 없어져서 거기에는 놓을 수 없어요"],
  "S・G・壁の数を確認してね。SからGへ必ず行ける道が必要です": ["Check S, G and the number of walls. There must be a path from S to G", "S·G·벽 개수를 확인해 주세요. S에서 G로 반드시 갈 수 있는 길이 필요해요"],

  // --- 賭け ---
  "賭けられるのは1フロアだけです。": ["You can bet on one floor only. ", "걸 수 있는 건 1플로어뿐이에요. "],
  "{f}フロアに賭けています(賭けられるのは1フロアだけ)": ["You've bet on floor {f} (only one floor allowed)", "{f} 플로어에 걸었어요 (1플로어만 걸 수 있어요)"],

  // --- 大会 ---
  "🏆 優勝 {n}!": ["🏆 Champion: {n}!", "🏆 우승 {n}!"],
  "🏆 優勝 ": ["🏆 Champion: ", "🏆 우승 "],
  "次の試合({n}試合を同時に)": ["Next matches ({n} at the same time)", "다음 경기 ({n}경기 동시에)"],
  "次の試合({r})": ["Next match ({r})", "다음 경기 ({r})"],
  "管理者が大会を終了するのを待っています…": ["Waiting for the host to end the event…", "방장이 대회를 종료하기를 기다리는 중…"],
  "管理者が「開始」を押すのを待っています…": ["Waiting for the host to tap “Start”…", "방장이 「시작」을 누르기를 기다리는 중…"],
  "第{i}/{n}試合が終わりました": ["Match {i}/{n} is over", "제{i}/{n}경기가 끝났어요"],
  "引き分け!勝者を選んでください": ["Draw! Choose the winner", "무승부! 승자를 골라 주세요"],
  "{n}の勝ち": ["{n} wins", "{n} 승리"],
  "{f}フロア 引き分け → 勝者:{w}": ["Floor {f}: draw → winner: {w}", "{f} 플로어 무승부 → 승자: {w}"],
  "選んでください": ["please choose", "골라 주세요"],
  "{f}フロア 引き分け": ["Floor {f}: draw", "{f} 플로어 무승부"],
  "{f}フロア {n}の勝ち": ["Floor {f}: {n} wins", "{f} 플로어 {n} 승리"],
  "全フロアの試合が終わりました": ["All floor matches are over", "모든 플로어 경기가 끝났어요"],
  "第{i}〜{j}/{n}試合が終わりました": ["Matches {i}–{j}/{n} are over", "제{i}~{j}/{n}경기가 끝났어요"],
  "引き分けの勝者を選んでください": ["Choose the winner of the draw", "무승부의 승자를 골라 주세요"],
  "出題者 ": ["Maze maker ", "출제자 "],
  "<br>挑戦者 ": ["<br>Challengers ", "<br>도전자 "],
  "順位": ["Rank", "순위"],
  "名前": ["Name", "이름"],
  "勝-負-分": ["W-L-D", "승-패-무"],
  "出場": ["Played", "출전"],
  "第{i}試合 {f}": ["Match {i} {f}", "제{i}경기 {f}"],
  "第{i}/{n}試合<br>形式を選んでください": ["Match {i}/{n}<br>Choose the format", "제{i}/{n}경기<br>형식을 골라 주세요"],
  "第{i}〜{j}/{n}試合 {f}(同時)": ["Matches {i}–{j}/{n} {f} (at the same time)", "제{i}~{j}/{n}경기 {f} (동시)"],
  "第{i}/{n}試合 {f}": ["Match {i}/{n} {f}", "제{i}/{n}경기 {f}"],
  "管理者が形式を選んでいます…": ["The host is choosing the format…", "방장이 형식을 고르는 중…"],
  "その形式を行う人数が足りません": ["Not enough players for that format", "그 형식을 할 인원이 부족해요"],

  // --- ボーナスウォール ---

  // --- 対戦 ---
  "参加者が退出しました": ["A player left", "참가자가 나갔어요"],
  "出題者が退出したので中止しました": ["The maze maker left, so the game was stopped", "출제자가 나가서 중지했어요"],
  "{n}位 ": ["#{n} ", "{n}위 "],
  "出題者 {n} の勝ち(誰もゴールできず)": ["Maze maker {n} wins (nobody reached the goal)", "출제자 {n} 승리 (아무도 골인 못 함)"],
  "管理者が「次へ」を押すのを待っています…": ["Waiting for the host to tap “Next”…", "방장이 「다음」을 누르기를 기다리는 중…"],
  "管理者がロビーに戻すのを待っています…": ["Waiting for the host to return to the lobby…", "방장이 로비로 돌아가기를 기다리는 중…"],
  "ほかのフロアが終わるのを待っています(下のボタンで観戦できます)": ["Waiting for the other floors to finish (watch them with the buttons below)", "다른 플로어가 끝나기를 기다리는 중 (아래 버튼으로 관전할 수 있어요)"],
};
export const _DICT = I18N;   // 確かめる道具(tools/check-i18n.mjs)用
