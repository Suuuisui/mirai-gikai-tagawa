/**
 * 田川市長の特設ページに載せる固定情報【田川市専用】
 *
 * 捏造禁止。公式サイト・公式の投開票速報・当サイトの委員会記録で確認できる
 * 事実だけを載せる。出典に無い項目（出身地・家族など）は載せない。
 * 市長が代わったときに直す固有名詞・日付はすべてこのファイルに集める。
 *
 * ## 出典
 * - 市長プロフィール（2026-07-13更新）:
 *   https://www.joho.tagawa.fukuoka.jp/kiji0033669/index.html
 * - 令和8年7月12日執行 田川市長選挙及び田川市議会議員補欠選挙「投・開票速報」:
 *   https://www.joho.tagawa.fukuoka.jp/kiji00311845/index.html
 * - 就任後の動き・就任までの経緯: 当サイトの委員会記録（committee_meetings）
 */

export interface MayorProfile {
  /** 姓 名（半角スペース区切り） */
  name: string;
  reading: string;
  /** YYYY-MM-DD */
  birthDate: string;
  /** 就任日（YYYY-MM-DD）。この日以降の議案を「新市長の提出議案」として扱う */
  inaugurationDate: string;
  term: string;
  /** 公式プロフィールの記載順 */
  career: readonly string[];
  officialProfileUrl: string;
  /** 転記元の公式プロフィールの更新日（表示用） */
  profileAsOf: string;
}

/**
 * 前市長の氏名（文中で使うため分かち書きしない表示用の文字列）。
 * このページは浦野市長のページなので、退職までの経緯や不信任決議など
 * 前市長に関する記述では必ずこの氏名を明記し、「市長」とだけ書かない
 * （mayor-profile.test.ts が機械的に確認する）。
 * ROAD_TO_INAUGURATION は村上氏個人の経緯なので、次に市長が代わったときは
 * この定数を差し替えるのではなく経緯そのものを書き直す。
 * 議案名で引く billName（"議案第41号　村上卓哉田川市長に対する…"）は
 * DBの議案名と一致させる必要があるため、この定数を使わず文字列のまま置く
 */
export const FORMER_MAYOR_NAME = "村上卓哉";

export const MAYOR_PROFILE: MayorProfile = {
  name: "浦野 仁",
  reading: "うらの じん",
  birthDate: "1995-06-24",
  inaugurationDate: "2026-07-13",
  term: "1期目",
  career: [
    "福岡県立田川高等学校卒業",
    "旅館、飲食店、小売業など多様な職種に従事",
    "北九州市立大学法学部在学中に学習塾「夢塾」を起業",
    "夢塾を田川市内3校舎と福岡市の計4校舎に拡大",
    "米国ボストンの大学院（HULT）でMIB（国際経営学修士）を修了",
  ],
  officialProfileUrl:
    "https://www.joho.tagawa.fukuoka.jp/kiji0033669/index.html",
  profileAsOf: "2026年7月13日",
};

export interface ElectionCandidate {
  /** 公式速報の表記（ひらがな表記の候補者はそのまま） */
  name: string;
  votes: number;
  /** 新人／前職／元職 */
  status: "新" | "前" | "元";
  elected: boolean;
}

export interface ElectionResult {
  /** 執行日（YYYY-MM-DD） */
  date: string;
  reason: string;
  candidates: readonly ElectionCandidate[];
  sourceUrl: string;
}

/** 令和8年7月12日執行 田川市長選挙 */
export const MAYORAL_ELECTION: ElectionResult = {
  date: "2026-07-12",
  reason: `前市長・${FORMER_MAYOR_NAME}氏の退職に伴う選挙`,
  candidates: [
    { name: "浦野 仁", votes: 8345, status: "新", elected: true },
    { name: "ふたば 公人", votes: 4637, status: "元", elected: false },
    { name: "村上 たくや", votes: 4232, status: "前", elected: false },
    { name: "佐々木 まこと", votes: 3399, status: "新", elected: false },
  ],
  sourceUrl: "https://www.joho.tagawa.fukuoka.jp/kiji00311845/index.html",
};

export interface ByElectionResult {
  seats: number;
  candidates: readonly ElectionCandidate[];
}

/** 同日執行の田川市議会議員補欠選挙（欠員2） */
export const COUNCIL_BY_ELECTION: ByElectionResult = {
  seats: 2,
  candidates: [
    { name: "いまむら 寿人", votes: 6913, status: "元", elected: true },
    { name: "せら 翔二郎", votes: 5103, status: "新", elected: true },
    { name: "清田 こうへい", votes: 3587, status: "新", elected: false },
    { name: "白石 てんいち", votes: 3192, status: "元", elected: false },
  ],
};

/** 出来事の出典。会議・議案は名前で持ち、IDはローダーが一覧から引く */
export type TimelineSource =
  | { kind: "meeting"; committeeName: string; meetingDate: string }
  | { kind: "bill"; billName: string }
  | { kind: "official"; url: string; label: string };

export interface TimelineEvent {
  /** YYYY-MM-DD */
  date: string;
  /** 何が起きたかが一目で分かる見出し（30字以内） */
  title: string;
  /** 出典の見出し・記載の範囲で書く（推測を足さない） */
  description: string;
  source: TimelineSource;
}

/** 令和8年9月定例会の初日（9月7日）の本会議。所信表明・議案の提案があった */
const SEPTEMBER_SESSION_OPENING = {
  kind: "meeting",
  committeeName: "本会議",
  meetingDate: "2026-09-07",
} as const satisfies TimelineSource;

/**
 * 就任後に市長と市役所（執行部）が議会でしたこと【古い順・手で追記する】
 *
 * 委員会記録を取り込んだら、市長に関わる事実をここに追記する。
 * 要点の文字列から「市長」を含む文を機械的に拾う方式は、前市長を指す文まで
 * 新市長の動きとして出してしまったため、人が読んで書く。
 * title は「何をしたか」の形、description は出典の記録に書かれた範囲に留める
 */
export const MAYOR_ACTIONS: readonly TimelineEvent[] = [
  {
    date: "2026-07-13",
    title: "田川市長に就任",
    description: `前市長・${FORMER_MAYOR_NAME}氏の退職に伴う7月12日の市長選で初当選し、翌13日に就任しました（1期目）。`,
    source: {
      kind: "official",
      url: MAYOR_PROFILE.officialProfileUrl,
      label: "田川市 市長プロフィール",
    },
  },
  {
    date: "2026-08-04",
    title: "総務文教委員会で就任のあいさつ",
    description:
      "委員会の冒頭で就任のあいさつを行いました。同じ日、補欠選挙で当選した世羅翔二郎議員も委員として紹介されています。",
    source: {
      kind: "meeting",
      committeeName: "総務文教委員会",
      meetingDate: "2026-08-04",
    },
  },
  {
    date: "2026-08-04",
    title: "ハラスメント防止条例をつくる方針を市が報告",
    description: `市長・副市長・教育長・議員・職員を対象にハラスメントを禁止し、外部の相談窓口を設ける条例です。早ければ9月議会に提案します。前市長・${FORMER_MAYOR_NAME}氏の給料5割減額の条例は、退職に伴い廃止する方針も示されました。`,
    source: {
      kind: "meeting",
      committeeName: "総務文教委員会",
      meetingDate: "2026-08-04",
    },
  },
  {
    date: "2026-08-10",
    title: "8月臨時会に議案2件を提出、副市長に盛坪達人氏",
    description: `前市長・${FORMER_MAYOR_NAME}氏の給料5割減額の期間を退職日の5月31日までに短縮する条例改正と、新しい副市長に盛坪達人氏（当時の教育部長）を選任することへの同意を求める議案を提出し、いずれも可決されました。副市長の選任は無記名投票で賛成13票・反対4票。本会議の冒頭では就任のあいさつを行いました。`,
    source: {
      kind: "meeting",
      committeeName: "本会議",
      meetingDate: "2026-08-10",
    },
  },
  {
    date: "2026-08-17",
    title: "東高校跡地の請願、新市長の方針を聞くため継続審査に",
    description:
      "建設経済委員会で、田川東高校跡地の活用の早期実現を求める請願が、新市長の方針を聞いてから判断するとして継続審査になりました。",
    source: {
      kind: "meeting",
      committeeName: "建設経済委員会",
      meetingDate: "2026-08-17",
    },
  },
  {
    date: "2026-08-19",
    title: "9月定例会に20議案を提出予定と市が説明",
    description:
      "9月7日開会の定例会に、令和7年度決算の認定6件、補正予算5件、条例3件などの計20議案と報告4件を出す予定です。令和7年度の一般会計決算は実質収支7億9445万円の黒字でした。",
    source: {
      kind: "meeting",
      committeeName: "議会運営委員会",
      meetingDate: "2026-08-19",
    },
  },
  {
    date: "2026-09-07",
    title: "9月定例会で所信表明、教育・子育てを最優先に4つの改革",
    description:
      "就任後はじめての定例会の冒頭で所信を表明し、教育・子育て・経済・福祉の4つの改革を柱に掲げました（要点は上の所信表明のポイントに）。同じ日に補正予算5件・条例3件などの議案11件を提出しました。",
    source: SEPTEMBER_SESSION_OPENING,
  },
  {
    date: "2026-09-09",
    title: "一般質問1日目、4つの改革の財源や防災を答弁",
    description:
      "榊原大祐議員の「4つの改革」への質問に、教育・子育てを1丁目1番地とし、企業誘致やふるさと納税の強化などで財源を確保すると答弁しました。山野義人議員が求めた高齢者のRSウイルスワクチン接種費用の助成は「接種対象や効果、財政負担を整理しながら情報収集する」、田守健治議員の防災の質問には「自助・共助・公助を基本に、自らも研修を受ける」と答えています。",
    source: {
      kind: "meeting",
      committeeName: "本会議（一般質問）",
      meetingDate: "2026-09-09",
    },
  },
  {
    date: "2026-09-10",
    title: "一般質問2日目、「平成筑豊鉄道を残したい」と答弁",
    description:
      "石松和幸議員・今村寿人議員の質問に、平成筑豊鉄道を「何とかして残したい」と述べ、国や県に支援を強く求めて法定協議会に方向性の見直しを要望すると答弁しました。尾﨑行人議員には学力のV字回復と不登校の改善を固く約束。今村議員が求めた第三者調査委員会費用の前市長への請求は「現時点で考えはない」、永松広宣議員には新庁舎の概算約119億円を建設費の上限設定も含めて見直すと答えました。",
    source: {
      kind: "meeting",
      committeeName: "本会議（一般質問）",
      meetingDate: "2026-09-10",
    },
  },
  {
    date: "2026-09-11",
    title: "一般質問3日目、防犯灯の電気代の公費負担を前向きに検討",
    description:
      "香月隆一議員の質問に、防犯灯は公共インフラだとして電気代（年約800万円）の公費負担を早急に前向きに検討すると答弁しました。村吉勇介議員には情報公開を「市民の知る権利を保障する重要な制度」とし、一部事務組合にも公開を求めると答弁。佐藤俊一議員の糒地区のバイオマス火力発電所の質問には、自ら住民と事業者双方から話を聞き、稼働前の住民説明会を事業者に要望すると答えました。",
    source: {
      kind: "meeting",
      committeeName: "本会議（一般質問）",
      meetingDate: "2026-09-11",
    },
  },
  {
    date: "2026-09-14",
    title: "市長のSNSから市民の声をAIで集める実証、10月開始へ",
    description:
      "総務文教委員会で市が「田川市版ブロードリスニング」の実施を報告しました。市長のSNSに市の公式システムへのリンクを置いて意見を集め、AIで分類・可視化する仕組みで、ほかの人の意見への返信や共感の表示もでき、必要に応じて対話の場を設けることも検討するとしています。早稲田大学デモクラシー創造研究所などの協力による実証研究として、10月中に1回目を始める予定です。システムは原則無償で使い、費用が出た場合は今年度の予算の範囲内で賄うとしています。",
    source: {
      kind: "meeting",
      committeeName: "総務文教委員会",
      meetingDate: "2026-09-14",
    },
  },
  {
    date: "2026-09-16",
    title: "建設経済委員会で東高校跡地と平成筑豊鉄道を答弁",
    description:
      "田川東高校跡地の活用を求める請願の審査に出席し、跡地は新庁舎建て替えの候補地の一つとして残っているため活用策は未定としたうえで、市の一等地であり公約どおり活用してまちづくりに生かしたい、候補から外れた場合は地域の意見も踏まえて早急に開発を進めたいと答えました。請願は委員1人の欠席で継続審査です。平成筑豊鉄道については、国への要望活動を年内に実現できるよう調整していると答弁しました。",
    source: {
      kind: "meeting",
      committeeName: "建設経済委員会",
      meetingDate: "2026-09-16",
    },
  },
  {
    date: "2026-09-29",
    title: "補正予算など11議案が可決、決算と人事案件を提出",
    description:
      "9月7日に提出した補正予算5件・条例3件・規約の変更2件・工事請負契約1件の計11議案が本会議で可決されました（福岡県田川地区消防組合の規約変更は起立採決で賛成多数、ほかの10件は異議なし）。同じ日に令和7年度決算の認定6件を提出して常任委員会に付託され、市長が自ら説明した教育委員会委員の任命（小森田加恵氏）と人権擁護委員候補者2人の推薦も、異議なく同意されました。",
    source: {
      kind: "meeting",
      committeeName: "本会議",
      meetingDate: "2026-09-29",
    },
  },
  {
    date: "2026-09-30",
    title: "令和8年度予算の新規・未執行事業を一時凍結する方針",
    description:
      "決算を審査する総務文教委員会の冒頭で発言を求め、令和8年度の予算は市長選挙の年に通常組まれる骨格予算ではなく前市長のもとで編成された本格予算だとして、新規事業や未執行の事業を中心に執行をいったん凍結し、公約の実現も含めて自ら政策判断したいと報告しました。凍結の対象となる事業は早急に洗い出して、あらためて議員に報告するとしています。",
    source: {
      kind: "meeting",
      committeeName: "総務文教委員会",
      meetingDate: "2026-09-30",
    },
  },
  {
    date: "2026-10-01",
    title: "厚生委員会で組合の情報公開や子育て施策のPRを答弁",
    description:
      "決算を審査する厚生委員会でも冒頭に予算執行の一時凍結を報告しました。ごみ処理などを担う組合の資料が議会に示されないという指摘には、情報を出さない姿勢は疑念や地域間の対立を生むとして、出さない理由を確かめたうえで、組合が情報を出せる体制づくりに働きかけると答えました。高校生までの医療費や給食費の無償化など市の子育て施策は高い水準なのに知られていないとして、PRを強めていくとも述べています。",
    source: {
      kind: "meeting",
      committeeName: "厚生委員会",
      meetingDate: "2026-10-01",
    },
  },
  {
    date: "2026-10-02",
    title: "建設経済委員会でも凍結を報告、予算の組み替えに言及",
    description:
      "決算を審査する建設経済委員会の冒頭でも、新規事業や未執行の事業を中心に執行をいったん凍結して自ら政策判断をしたいと報告しました。時期を問われ、具体的には決まっていないがなるべく早く示したいと答え、予算の組み替えについては「必要があればやりたい」と述べました。議長からは、残りの議会は2回で時間が限られ市民生活への影響もありうるとして、慎重な対応を求める意見が出ました。",
    source: {
      kind: "meeting",
      committeeName: "建設経済委員会",
      meetingDate: "2026-10-02",
    },
  },
  {
    date: "2026-10-08",
    title: "初の定例会が閉会、災害復旧の補正予算を追加で提出",
    description:
      "9月定例会の最終日に、令和8年熊本地震の災害復旧などのための一般会計補正予算（3,795万3千円の増額）と、コミュニティバスの車両を購入する議案を追加で提出し、どちらも可決されました。前年度にあたる令和7年度の決算は、一般会計が不認定、特別会計と病院事業会計の5件が認定となりました。閉会の挨拶では、本会議や委員会で出された意見・要望を今後の市政運営に生かすと述べました。",
    source: {
      kind: "meeting",
      committeeName: "本会議",
      meetingDate: "2026-10-08",
    },
  },
  {
    date: "2026-11-06",
    title: "6事業の執行を止め、続けるかを検討",
    description:
      "子ども第3の居場所づくり、プログラミング教室、田川小学校の階段通路の新設、市外通学者の給食費補助、スポーツ体験事業、棚木市営住宅の建替えの6事業です。副市長は、できる限り3月議会までに結論を報告したいと答えました。",
    source: {
      kind: "meeting",
      committeeName: "厚生委員会",
      meetingDate: "2026-11-06",
    },
  },
  {
    date: "2026-11-13",
    title: "新しい教育長に山下晃司氏を任命へ、議会が同意",
    description:
      "臨時会に人事議案を提出し、異議なく同意されました。浦野市長は、教育改革は人生の悲願だと述べ、市の不登校率は全国平均の2倍以上だとして協力を求めました。",
    source: {
      kind: "meeting",
      committeeName: "本会議",
      meetingDate: "2026-11-13",
    },
  },
  {
    date: "2026-12-01",
    title: "12月定例会が開会、給与改定と補正予算を提案",
    description:
      "国の人事院勧告に合わせて職員の給与を上げる条例や補正予算などを提出し、給与に関する議案は初日に可決されました。議員の期末手当を上げる議案は賛成12人・反対4人でした。",
    source: {
      kind: "meeting",
      committeeName: "本会議",
      meetingDate: "2026-12-01",
    },
  },
  {
    date: "2026-12-03",
    title: "平成筑豊鉄道は存続の道も探ると答弁",
    description:
      "路線バスへの転換の決定を尊重しつつ、存続の道も並行して模索していると答えました。沿線の首長の賛同は得られず、単独で行動しているとしています。",
    source: {
      kind: "meeting",
      committeeName: "本会議（一般質問）",
      meetingDate: "2026-12-03",
    },
  },
  {
    date: "2026-12-04",
    title: "デマンド交通は「現時点では難しい」と答弁",
    description:
      "予約に応じて走るデマンド交通について、バス停の増設などを優先すると答えました。バイオマス発電所の試運転前の住民説明会は、事業者から開催の回答を得ており、自身も参加するとしました。",
    source: {
      kind: "meeting",
      committeeName: "本会議（一般質問）",
      meetingDate: "2026-12-04",
    },
  },
  {
    date: "2026-12-07",
    title: "市内小中学校の給食無償化は続けると答弁",
    description:
      "市外の学校に通う子どもへの補助など、それを上回る分は来年度予算に向けて再検討し、遅くとも3月議会までに説明するとしました。",
    source: {
      kind: "meeting",
      committeeName: "本会議（一般質問）",
      meetingDate: "2026-12-07",
    },
  },
  {
    date: "2026-12-10",
    title: "広報の全戸配布に意欲",
    description:
      "福祉などの情報が市民に半分程度しか届いていないとして、なるべく早く全戸に配れるよう担当課と協議していると答えました。",
    source: {
      kind: "meeting",
      committeeName: "厚生委員会",
      meetingDate: "2026-12-10",
    },
  },
  {
    date: "2026-12-18",
    title: "12月定例会が閉会、提出議案はすべて可決・同意",
    description:
      "障害者の医療費助成などの補正予算や、市営住宅の収入基準を緩める条例改正が可決されました。閉会のあいさつでは就任からの5カ月を振り返り、来年以降も議員と議論しながら市を良くしていきたいと述べました。",
    source: {
      kind: "meeting",
      committeeName: "本会議",
      meetingDate: "2026-12-18",
    },
  },
];

export interface PolicyPillar {
  /** 改革の名前（例: 教育改革） */
  title: string;
  /** その改革で目指す姿の一言（所信表明の言葉の範囲で） */
  goal: string;
  /** 掲げた具体策（所信表明で述べた順） */
  items: readonly string[];
}

export interface PolicySpeech {
  /** 所信表明の全体を貫く姿勢（本人の言葉の要旨） */
  stance: readonly string[];
  /** 最優先と位置づけた分野の説明 */
  priority: string;
  pillars: readonly PolicyPillar[];
  /** 4つの改革のほかに触れた取り組み */
  others: readonly string[];
  /** 本会議の最後に本人が訂正した内容（あれば） */
  correction?: string;
  /** 所信表明を行った本会議（日付はここから取る） */
  source: Extract<TimelineSource, { kind: "meeting" }>;
  videoUrl: string;
}

/**
 * 令和8年9月7日の本会議で浦野市長が行った所信表明の要点【田川市専用】。
 * 出典は公式YouTubeの本会議中継（自動字幕）で、言い回しは本人の言葉の範囲に
 * 留める（政策の中身を推測して補わない）。会議録が公開されたら照合する
 */
export const MAYOR_POLICY_SPEECH: PolicySpeech = {
  stance: [
    "利権やしがらみと断固として決別し、市民最優先の政治を貫く",
    "「田川市は良くなったね」「田川市がうらやましいね」と言われる市を目指す",
    "田川市の発展を地方創生の成功モデル「田川市モデル」として全国に広げたい",
  ],
  priority:
    "教育・子育て政策を田川市の未来を左右する「1丁目1番地」の政策と位置づけ、限られた財源の中でも重点的に取り組む。子どもたちへの投資は田川市の未来そのものへの投資、と説明した",
  pillars: [
    {
      title: "教育改革",
      goal: "学力のV字回復",
      items: [
        "学習環境を根本から見直し、すべての子どもが安心して学習に取り組める環境をつくる",
        "キャリア教育を拡充する",
        "先端技術を活用した新たな「田川市モデル」の教育を構築する",
      ],
    },
    {
      title: "子育て改革",
      goal: "「子育てをするなら田川市」と言われる子育て環境",
      items: [
        "出産お祝い金制度を拡充する",
        "奨学金返済支援制度を新たに創設する",
      ],
    },
    {
      title: "経済改革",
      goal: "田川市の活気を取り戻す",
      items: [
        "SNSを活用して田川市の発信力を高め、ふるさと納税のさらなる増収を目指す",
        "東高校跡地や田川後藤寺駅周辺の再開発を進める",
        "企業誘致を進める",
      ],
    },
    {
      title: "福祉改革",
      goal: "安心して暮らせるまち",
      items: [
        "コミュニティバスの増便などで移動手段を拡充する",
        "医療・介護・福祉の連携を強化する",
      ],
    },
  ],
  others: [
    "ブロードリスニングなどを活用し、市民の細やかな声を政策に反映する仕組みをつくる",
    "まちの景観整備でまちの魅力をつくる",
    "文化・スポーツの振興で市民の活気をつくる",
  ],
  correction:
    "本会議の最後に、子育て改革で「新たな奨学金支援制度の創設」と述べた部分を「奨学金返済支援制度」に訂正した",
  source: SEPTEMBER_SESSION_OPENING,
  videoUrl: "https://www.youtube.com/watch?v=kaXdoYDT3d0",
};

/** 市長交代の経緯セクションの導入文。タイムラインを読む前の3行まとめ */
export const ROAD_TO_INAUGURATION_SUMMARY = `前市長・${FORMER_MAYOR_NAME}氏が公務出張中の不適切な関係を認め、ハラスメント問題も指摘されたことを受け、議会は給料の5割減額や第三者調査委員会の設置で対応し、村上氏への不信任決議案は2度とも否決されました。第三者委員会の報告後、村上氏は2026年5月31日に退職し、7月12日の市長選で浦野氏が当選しました。`;

/**
 * 前市長の問題が表面化してから新市長就任までの経緯【古い順】。
 * title/description は各出典（委員会記録の見出し等）の範囲内に留める
 */
export const ROAD_TO_INAUGURATION: readonly TimelineEvent[] = [
  {
    date: "2025-02-19",
    title: `${FORMER_MAYOR_NAME}市長の公務出張問題が表面化`,
    description: `全員協議会で${FORMER_MAYOR_NAME}市長が公務出張中の不適切な関係を認め、辞職は否定したうえで報酬の30%削減を表明しました。`,
    source: {
      kind: "meeting",
      committeeName: "全員協議会",
      meetingDate: "2025-02-19",
    },
  },
  {
    date: "2025-03-19",
    title: `${FORMER_MAYOR_NAME}市長の給料5割減額条例が可決`,
    description: `総務文教委員会で減額条例を可決。「問題の幕引きは許さない」との討論もありました。同じ日に出された${FORMER_MAYOR_NAME}市長への最初の不信任決議案（議案第38号）は否決されています。`,
    source: {
      kind: "meeting",
      committeeName: "総務文教委員会",
      meetingDate: "2025-03-19",
    },
  },
  {
    date: "2025-04-30",
    title: `${FORMER_MAYOR_NAME}市長への2度目の不信任決議案も否決`,
    description:
      "臨時会で採決。市民からは起立採決の要望が出ましたが、採決方法は無記名投票に決まり、決議案（議案第41号）は否決されました。",
    source: {
      kind: "bill",
      // DBの議案名と一致させるため表記を変えない（FORMER_MAYOR_NAME は使わない）
      billName: "議案第41号　村上卓哉田川市長に対する不信任決議について",
    },
  },
  {
    date: "2025-07-24",
    title: `${FORMER_MAYOR_NAME}市長のハラスメント問題を調べる第三者委員会を設置`,
    description: "設置経費988万円を含む議案を総務文教委員会で可決しました。",
    source: {
      kind: "meeting",
      committeeName: "総務文教委員会",
      meetingDate: "2025-07-24",
    },
  },
  {
    date: "2026-05-19",
    title: `第三者委員会の調査結果に${FORMER_MAYOR_NAME}市長が陳謝`,
    description: `総務文教委員会で調査結果が報告され、${FORMER_MAYOR_NAME}市長が陳謝。質疑への回答は留保されました。`,
    source: {
      kind: "meeting",
      committeeName: "総務文教委員会",
      meetingDate: "2026-05-19",
    },
  },
  {
    date: "2026-05-25",
    title: `${FORMER_MAYOR_NAME}市長が5月31日付の退職を申し出`,
    description:
      "議会運営委員会で退職の申し出が報告され、副市長が陳謝しました。",
    source: {
      kind: "meeting",
      committeeName: "議会運営委員会",
      meetingDate: "2026-05-25",
    },
  },
  {
    date: "2026-05-29",
    title: `臨時会が${FORMER_MAYOR_NAME}市長の退職に同意、5月31日に退職`,
    description: `「市長の退職の期日に関する同意について」が可決され、${FORMER_MAYOR_NAME}市長は5月31日付で退職しました。`,
    source: {
      kind: "bill",
      billName: "市長の退職の期日に関する同意について",
    },
  },
  {
    date: "2026-07-12",
    title: "市長選で浦野仁氏が初当選",
    description:
      "4人が立候補し、浦野氏が8,345票で当選。前市長・元市長を破りました。同日の市議補欠選挙では今村寿人氏と世羅翔二郎氏が当選しています。",
    source: {
      kind: "official",
      url: MAYORAL_ELECTION.sourceUrl,
      label: "田川市の投・開票速報",
    },
  },
  {
    date: "2026-07-13",
    title: "浦野仁市長が就任（1期目）",
    description: "8月4日の総務文教委員会で就任のあいさつを行いました。",
    source: {
      kind: "official",
      url: MAYOR_PROFILE.officialProfileUrl,
      label: "田川市 市長プロフィール",
    },
  },
];

export interface UpcomingSession {
  name: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD */
  endDate: string;
  /** 「就任後はじめての定例会」のような、注目する理由の一言 */
  note: string;
  /** 議会運営委員会で説明された提出予定の議案数（予報値。DBには無い） */
  billCount: number;
  /** 見どころ（出典の範囲内で3つまで） */
  highlights: readonly string[];
  source: TimelineSource;
}

/**
 * 会期中（または次に控える）定例会の案内。9月7日の本会議（所信表明・議案の提案）、
 * 公式サイトの会期日程表、9月14〜16日の常任委員会と9月29日の本会議の記録に基づく。
 * 会期が終わると表示されなくなる（判定はローダー側）
 * ので、終わったら次の定例会の内容に書き換えるか、この定数ごと消す
 */
export const UPCOMING_SESSION: UpcomingSession = {
  name: "令和8年第6回9月定例会",
  startDate: "2026-09-07",
  endDate: "2026-10-08",
  note: "就任後はじめての定例会",
  billCount: 20,
  highlights: [
    "9月7日に浦野市長が所信表明。補正予算5件・条例3件など11議案を提出し、9月29日の本会議ですべて可決",
    "9月9〜11日に議員14人が一般質問。市長の4つの改革やふるさと納税、防災、平成筑豊鉄道などを質問",
    "9月29日に提出された令和7年度決算の認定議案6件は、10月8日の本会議で一般会計が不認定、ほか5件が認定に",
  ],
  source: SEPTEMBER_SESSION_OPENING,
};
