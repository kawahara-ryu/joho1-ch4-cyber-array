/**
 * 共通テスト実戦演習 ＆ LegoSuite 全マシマシ統合モジュール
 * 対象: （4章体験型_配列）ねこ宅配・サイバー配列パニック
 */
(function initCh4ArraySuite() {
    if (typeof LegoSuite === 'undefined') return;

    const sound = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : null;
    const APP_ID = 'ch4-array';
    const PASSCODE = '配列の添字は0始まりか1始まりか最初に確認するニャ';

    let suiteScore = 0;
    const syncStampIfReady = () => {
        if (typeof LegoUI !== 'undefined' && LegoUI.recordStamp) {
            LegoUI.recordStamp(APP_ID, {
                title: 'ねこ宅配・サイバー配列パニック',
                chapter: 4,
                charName: '宅配ハッカー猫',
                bestScore: Math.max(1800, suiteScore),
                rank: suiteScore >= 2400 ? 'SSS' : 'AAA',
                passcode: PASSCODE
            });
        }
    };

    const suite = LegoSuite.create({
        appId: APP_ID,
        appTitle: 'ねこ宅配・サイバー配列パニック',
        chapter: 4,
        unitTitle: '配列の添字・DNCL最小値探索 ＆ 線形探索 vs 二分探索',
        charName: '宅配ハッカー猫',
        mascotSrc: './cat_delivery.png',
        mascotQuote: '共通テストでは0始まりと1始まり両方出るニャ！添字の開始番号を真っ先に確認するニャ！',
        passcode: PASSCODE,
        sound,
        getScore: () => suiteScore,
        addScore: (pts) => {
            suiteScore += pts;
            if (suiteScore >= 1200) syncStampIfReady();
        },
        onMiss: () => {},
        jobLadder: [
            { minScore: 0, title: 'コンベア仕分け見習い' },
            { minScore: 1000, title: '添字トレース主任' },
            { minScore: 2200, title: '二分探索物流課長' },
            { minScore: 3400, title: 'サイバー配列総司令猫' }
        ],
        cramFormulas: [
            { head: '添字(インデックス)の鉄則', body: '0始まり・要素数Nの配列 → 有効添字は 0 〜 (N−1)！A[N]は範囲外エラー！' },
            { head: 'DNCLの記号ルール', body: '代入は左矢印「←」、等値比較は「=」！配列添字の始まりは問題冒頭を必読！' },
            { head: '線形探索 vs 二分探索', body: '線形＝先頭から順(最大N回・未整列OK) ／ 二分＝半分ずつ絞込(最大log₂N回・整列必須!)' },
            { head: '二分探索の中央計算', body: 'mid ← (left + right) ÷ 2 の整数部 ／ Target > Data[mid] なら left ← mid + 1！' }
        ],
        diagnoseMistake: (q) => {
            if (['ア', 'イ', 'ウ'].includes(q.label)) {
                return { id: 'idx_off1', name: '配列添字1ズレ・範囲外症候群', tip: '要素数5個・0始まりの配列の最後の添字は 5 ではなく「4（要素数−1）」！' };
            }
            if (['エ', 'オ'].includes(q.label)) {
                return { id: 'min_trace', name: 'DNCLループ更新見落とし病', tip: '変数 min_idx は「値」ではなく「最小値がある添字番号」を覚えている点に注意！' };
            }
            return { id: 'bin_search', name: '二分探索 left/right 更新ミス症', tip: 'mid の値自体が不一致なら mid を除外して left←mid+1 または right←mid-1 に絞る！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：配列の添字 ＆ DNCL最小値探索トレース（2025共テ型）',
                badge: '配列ブロック図・DNCLコード＆トレース表（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：添字の開始番号を確認', body: '図1の配列 <code>Akibi</code> は<b>0始まり（添字 0〜4）</b>！要素数5個なので末尾は <b>4</b>、<code>Akibi[5]</code> は範囲外エラー！' },
                    { head: 'STEP 2：DNCLを1周ずつトレース', body: '初期 <code>min_idx=0(値8)</code> → i=1で5&lt;8(更新:1) → i=2で12(維持) → i=3で3&lt;5(更新:<b>3</b>) → i=4で7(維持)！' },
                    { head: 'STEP 3：添字と値を取り違えない', body: '<code>min_idx</code> に入るのは「最小値がある場所の番号（添字）」、<code>Akibi[min_idx]</code> がその中身（値）！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        同じ型の複数のデータを1つの名前と番号でまとめて管理するデータ構造を配列といい、各箱の位置を示す番号を <span class="ls-blank-chip" id="ls-chip-0">ア</span>（インデックス）という。<strong>図1</strong>の配列 <code>Akibi</code>（全5要素、添字は <code>0</code> から始まる）において、先頭要素は <code>Akibi[0]</code>、末尾要素は <code>Akibi[</code> <span class="ls-blank-chip" id="ls-chip-1">イ</span> <code>]</code> であり、存在しない <code>Akibi[5]</code> にアクセスすると <span class="ls-blank-chip" id="ls-chip-2">ウ</span> エラーが発生する。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">📦 図1：配列 Akibi（添字0〜4）＆ DNCL最小値探索コード ＆ 表1：トレース表</div>
                        <div class="ls-img-figure">
                            <img src="./cat_delivery.png" alt="宅配ハッカー猫" class="ls-img-thumb">
                            <div style="flex:1;min-width:220px;">
                                <div class="ls-code-mock">配列 Akibi ← [8, 5, 12, 3, 7]  // 添字は 0〜4
min_idx ← 0
i を 1 から 4 まで 1 ずつ増やしながら繰り返す:
    もし Akibi[i] &lt; Akibi[min_idx] ならば:
        min_idx ← ［エ］
表示する(min_idx, Akibi[min_idx])</div>
                            </div>
                        </div>
                        <table class="ls-table" style="margin-top:8px;">
                            <thead><tr><th>ステップ</th><th>i</th><th>Akibi[i]</th><th>比較 (Akibi[i] &lt; Akibi[min_idx])</th><th>更新後の min_idx</th></tr></thead>
                            <tbody>
                                <tr><td>初期値</td><td>-</td><td>-</td><td>先頭 Akibi[0]=8 を仮の最小とする</td><td>0</td></tr>
                                <tr><td>1周目</td><td>1</td><td>5</td><td>5 &lt; 8 は真（更新あり）</td><td class="hl-blank">［オ］</td></tr>
                                <tr><td>2周目</td><td>2</td><td>12</td><td>12 &lt; 5 は偽（そのまま）</td><td>1</td></tr>
                                <tr><td>3周目</td><td>3</td><td>3</td><td>3 &lt; 5 は真（更新あり）</td><td class="hl-blank">［カ］</td></tr>
                                <tr><td>4周目</td><td>4</td><td>7</td><td>7 &lt; 3 は偽（そのまま）</td><td>3</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <p class="ls-passage-text">
                        <strong>図1</strong>のDNCLプログラムは、最も値が小さい要素の添字 <code>min_idx</code> を求める（2025年共通テスト型）。条件を満たしたときに <code>min_idx ←</code> <span class="ls-blank-chip" id="ls-chip-3">エ</span> として最小位置を更新する。<strong>表1</strong>のとおり、1周目終了時の <code>min_idx</code> は <span class="ls-blank-chip" id="ls-chip-4">オ</span>、3周目終了時は <span class="ls-blank-chip" id="ls-chip-5">カ</span> となる。なお、最小値が複数個ある場合に「最小の添字（先に見つかった方）」を残すには比較演算子を <code>&lt;</code> にし、「最大の添字（後から見つかった方）」で上書きしたい場合は <span class="ls-blank-chip" id="ls-chip-6">キ</span> に変えればよい。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：配列の各要素の位置を指定する番号（インデックス）の日本語名', opts: ['添字', '引数', '乱数', '基数'], ans: 0, hint: 'Data[0] の [ ] の中に添えて書く数字の名前！', exp: '配列内の各要素を区別する位置番号を<strong>添字</strong>（インデックス）といいます。' },
                    { label: 'イ', title: '空欄［イ］：添字0始まり・要素数5個の配列 Akibi の末尾要素の添字', opts: ['4', '5', '3', '6'], ans: 0, hint: '0, 1, 2, 3, [?] と5個数えると最後は 要素数 − 1！', exp: '0始まりで要素数5個なら添字は 0〜<strong>4</strong> になります（Akibi[4] = 7）。' },
                    { label: 'ウ', title: '空欄［ウ］：配列 Akibi（添字0〜4）で Akibi[5] を参照したときのエラー', opts: ['範囲外参照', 'ゼロ除算', '構文解析', '丸め誤差'], ans: 0, hint: '用意された配列の範囲（0〜4）の外にアクセスするエラー（IndexOutOfBounds）！', exp: '配列の有効範囲を超える添字にアクセスすると<strong>範囲外参照</strong>エラーになります。' },
                    { label: 'エ', title: '空欄［エ］：より小さい値を見つけたとき min_idx へ代入すべきもの（図1コード）', opts: ['i', 'Akibi[i]', 'min_idx + 1', '0'], ans: 0, hint: 'min_idx が記憶しているのは「最小値そのもの」ではなく「その場所（添字）」！', exp: '最小値がある添字番号を記憶する変数なので、現在の添字 <strong>i</strong> を代入します。' },
                    { label: 'オ', title: '空欄［オ］：表1の1周目（i=1, Akibi[1]=5 < 8）終了後の min_idx', opts: ['1', '0', '5', '8'], ans: 0, hint: '5 < 8 は真なので min_idx が現在の添字 i へ更新されるよ！', exp: 'Akibi[1]=5 は Akibi[0]=8 より小さいため、min_idx は <strong>1</strong> に更新されます。' },
                    { label: 'カ', title: '空欄［カ］：表1の3周目（i=3, Akibi[3]=3 < 5）終了後の min_idx', opts: ['3', '1', '2', '5'], ans: 0, hint: '3 < 5 は真なので min_idx が i=3 へ更新されるよ！', exp: 'Akibi[3]=3 は Akibi[1]=5 より小さいため、min_idx は <strong>3</strong> に更新されます。' },
                    { label: 'キ', title: '空欄［キ］：同じ最小値が複数あるとき「後ろ（大きい添字）」で上書きする比較演算子', opts: ['<=', '>', '!=', '='], ans: 0, hint: '同じ値（等しい）ときにも真になって更新されるように「以下」にする！', exp: '<strong><=</strong>（以下）にすれば、同じ最小値が後から出たときも上書きされて最大の添字が残ります。' }
                ]
            },
            {
                shortName: '類題2（応用）：線形探索 vs 二分探索（DNCLトレース＆計算量比較）',
                badge: '二分探索コード＆範囲縮小SVG・トレース表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：二分探索の大前提', body: '真ん中を見て左右を半分捨てるので、配列があらかじめ<b>整列（ソート）されていること</b>が絶対条件！' },
                    { head: 'STEP 2：Target=40 を2ステップ追跡', body: '①(0+6)÷2＝<b>mid=3</b>(値25) → 40&gt;25 なので <b>left ← mid + 1 = 4</b>！②(4+6)÷2＝<b>mid=5</b>(値40) → 2回で発見！' },
                    { head: 'STEP 3：計算量の劇的な差', body: 'データ数が2倍になっても、線形探索は比較回数2倍、二分探索は<b>最大+1回増えるだけ</b>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        配列から目的の値を探す基本手法には、先頭から順に調べる <span class="ls-blank-chip" id="ls-chip-0">ア</span> 探索と、探索範囲の中央値を比較して毎回範囲を半分に絞り込む <span class="ls-blank-chip" id="ls-chip-1">イ</span> 探索がある。後者のアルゴリズムを使うには、配列があらかじめ昇順または降順に <span class="ls-blank-chip" id="ls-chip-2">ウ</span> されていることが必須条件である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🔍 図1：二分探索の範囲縮小イメージ（Target=40）＆ 表1：DNCLトレース表</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：Data（添字0〜6、整列済）</div>
                                <svg class="ls-svg-light" viewBox="0 0 265 126" aria-label="二分探索範囲縮小図">
                                    <text x="8" y="16" font-size="8.5" font-weight="800" fill="#1e3a8a">Step1: left=0, right=6 → mid=［エ］(25)</text>
                                    <rect x="8" y="22" width="32" height="22" fill="#e2e8f0" stroke="#94a3b8"/><text x="24" y="36" text-anchor="middle" font-size="8.5" fill="#475569">4</text>
                                    <rect x="42" y="22" width="32" height="22" fill="#e2e8f0" stroke="#94a3b8"/><text x="58" y="36" text-anchor="middle" font-size="8.5" fill="#475569">11</text>
                                    <rect x="76" y="22" width="32" height="22" fill="#e2e8f0" stroke="#94a3b8"/><text x="92" y="36" text-anchor="middle" font-size="8.5" fill="#475569">18</text>
                                    <rect x="110" y="22" width="32" height="22" fill="#fef08a" stroke="#ca8a04" stroke-width="1.8"/><text x="126" y="36" text-anchor="middle" font-size="8.5" font-weight="800" fill="#854d0e">25</text>
                                    <rect x="144" y="22" width="32" height="22" fill="#dbeafe" stroke="#2563eb"/><text x="160" y="36" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1e3a8a">32</text>
                                    <rect x="178" y="22" width="32" height="22" fill="#dbeafe" stroke="#2563eb"/><text x="194" y="36" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1e3a8a">40</text>
                                    <rect x="212" y="22" width="32" height="22" fill="#dbeafe" stroke="#2563eb"/><text x="228" y="36" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1e3a8a">55</text>
                                    <text x="24" y="54" text-anchor="middle" font-size="7.5" fill="#64748b">[0]</text>
                                    <text x="58" y="54" text-anchor="middle" font-size="7.5" fill="#64748b">[1]</text>
                                    <text x="92" y="54" text-anchor="middle" font-size="7.5" fill="#64748b">[2]</text>
                                    <text x="126" y="54" text-anchor="middle" font-size="7.5" font-weight="800" fill="#ca8a04">[3]</text>
                                    <text x="160" y="54" text-anchor="middle" font-size="7.5" fill="#1d4ed8">[4]</text>
                                    <text x="194" y="54" text-anchor="middle" font-size="7.5" fill="#1d4ed8">[5]</text>
                                    <text x="228" y="54" text-anchor="middle" font-size="7.5" fill="#1d4ed8">[6]</text>
                                    <text x="8" y="74" font-size="8.5" font-weight="800" fill="#dc2626">40 &gt; 25 なので left ← ［オ］ (左半分カット!)</text>
                                    <text x="8" y="92" font-size="8.5" font-weight="800" fill="#15803d">Step2: left=4, right=6 → mid=5 (40) 一致!</text>
                                    <rect x="144" y="98" width="32" height="20" fill="#dbeafe" stroke="#2563eb"/><text x="160" y="111" text-anchor="middle" font-size="8.5" fill="#1e3a8a">32</text>
                                    <rect x="178" y="98" width="32" height="20" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/><text x="194" y="111" text-anchor="middle" font-size="8.5" font-weight="900" fill="#14532d">40★</text>
                                    <rect x="212" y="98" width="32" height="20" fill="#dbeafe" stroke="#2563eb"/><text x="228" y="111" text-anchor="middle" font-size="8.5" fill="#1e3a8a">55</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：トレース結果（Target = 40）</div>
                                <table class="ls-table">
                                    <thead><tr><th>回</th><th>left</th><th>right</th><th>mid</th><th>Data[mid]</th></tr></thead>
                                    <tbody>
                                        <tr><td>1</td><td>0</td><td>6</td><td class="hl-blank">［エ］</td><td>25 (&lt;40)</td></tr>
                                        <tr><td>2</td><td class="hl-blank">［オ］</td><td>6</td><td>5</td><td>40 (一致!)</td></tr>
                                    </tbody>
                                </table>
                                <div class="ls-mini-note" style="margin-top:6px;">線形探索なら6回比較、二分探索ならわずか2回で発見！</div>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>図1・表1</strong>のとおり、<code>left = 0, right = 6</code> から <code>mid ← (left + right) ÷ 2 の整数部</code> を求めると、1回目の <code>mid</code> は <span class="ls-blank-chip" id="ls-chip-3">エ</span> となり、<code>Data[3] = 25</code> は <code>Target = 40</code> より小さい。そこで右半分へ絞り込むため <code>left ←</code> <span class="ls-blank-chip" id="ls-chip-4">オ</span> に更新する。2回目で <code>Data[5] = 40</code> が一致し探索完了となる。なお、データ件数が2倍になったとき、二分探索の最大比較回数は <span class="ls-blank-chip" id="ls-chip-5">カ</span> ため、大規模データで圧倒的に高速である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：配列の先頭から1つずつ順番に目的の値を探す探索法', opts: ['線形', '二分', 'ハッシュ', '再帰'], ans: 0, hint: '端から一直線（リニア）に順に調べていく探索！', exp: '先頭から順に1要素ずつ比較する手法を<strong>線形探索</strong>（リニアサーチ）といいます。' },
                    { label: 'イ', title: '空欄［イ］：中央値と比較して探索範囲を毎回半分に絞る高速探索法', opts: ['二分', '線形', '全数', '順次'], ans: 0, hint: '毎回範囲を「2つに分ける」バイナリサーチ！', exp: '中央要素との大小比較で範囲を半減させ続ける手法が<strong>二分探索</strong>です。' },
                    { label: 'ウ', title: '空欄［ウ］：二分探索を適用するために配列へあらかじめ必要な前条件', opts: ['整列（ソート）', '暗号化', 'シャッフル', '圧縮'], ans: 0, hint: '大小順に並んでいないと「右か左か」を半分捨てられないよ！', exp: '二分探索はデータが昇順または降順に<strong>整列（ソート）</strong>されていることが必須条件です。' },
                    { label: 'エ', title: '空欄［エ］：表1の1回目（left=0, right=6）における中央添字 mid', opts: ['3', '2', '4', '6'], ans: 0, hint: '(0 + 6) ÷ 2 の整数部 ＝ ？', exp: '(0 + 6) ÷ 2 ＝ <strong>3</strong>（Data[3] = 25）です。' },
                    { label: 'オ', title: '空欄［オ］：Data[3]=25 < Target(40) のとき更新後の left（mid + 1）', opts: ['4', '3', '5', '2'], ans: 0, hint: 'mid(3)自身も不一致だったので除外して mid + 1 にするよ！', exp: '左半分（0〜3）を捨てて <code>left ← mid + 1 ＝ <strong>4</strong></code> に更新します。' },
                    { label: 'カ', title: '空欄［カ］：データ件数が2倍になったときの二分探索の最大比較回数の増え方', opts: ['最大1回しか増えない', 'ちょうど2倍に増える', 'ちょうど4倍に増える', '半分に減少する'], ans: 0, hint: '1回の比較で範囲が半分になる＝逆に見ると2倍になっても1回足すだけ！', exp: '1回の比較で範囲が半分になるため、件数が2倍になっても<strong>最大1回しか増えない</strong>（O(log N)）のが強みです。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'arr-rp1', tab: '答案1：要素数5＝末尾A[5]？', student: '📦 あわてんぼう宅配猫の答案',
                intro: '0始まり配列の末尾アクセスで IndexOutOfBounds 大爆発！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '要素数が5個の配列 Data = [10, 20, 30, 40, 50]（添字は0始まり）を用意したニャ。', isWrong: false },
                    { text: '最後の荷物「50」を取り出すには要素数と同じ Data[5] を参照すればOKだニャ！', isWrong: true },
                    { text: '0始まり配列の有効な添字は 0〜4 なので、最後の要素は Data[4] で参照するニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 範囲外エラーの原因をビシッと指摘せよ！',
                tsukkomiOpts: [
                    '0始まり・5要素なら添字は 0〜4！Data[5] は範囲外参照エラーで、末尾は Data[4] だ！',
                    '0始まり配列では最後の要素には絶対アクセスできない仕様だ！',
                    'Data[0] は空っぽなので 1〜5 を使えば Data[5] で50が取れる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'idx_off1', name: '配列添字1ズレ・範囲外症候群', tip: '0始まり・要素数N → 先頭は [0]、末尾は [N-1]！' },
                exp: '0始まり配列で要素数Nのとき末尾の添字は <strong>N − 1</strong>（5要素なら <code>Data[4]</code>）です！'
            },
            {
                id: 'arr-rp2', tab: '答案2：バラバラ配列に二分探索', student: '🐱 急ぎすぎハッカー猫の答案',
                intro: '二分探索の絶対条件を無視して使って見つからないバグが発生！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '未整理の荷物番号配列 [42, 7, 99, 15, 30] から「7」を素早く探したいニャ。', isWrong: false },
                    { text: '二分探索はどんな配列でも必ず使える最強の探索法なので、並べ替えず即実行したニャ！', isWrong: true },
                    { text: '中央の99と7を比べて右を捨てても、昇順でなければ正しく見つけられないニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 二分探索の必須条件を叩き込め！',
                tsukkomiOpts: [
                    '二分探索はあらかじめ昇順・降順に「整列（ソート）」された配列でしか使えない！',
                    '未整理の配列でも二分探索を2回連続で動かせば必ず正解が見つかる！',
                    '線形探索は整列されていない配列では使えないのでソートが必要だ！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'bin_search', name: '二分探索ソート前提忘れ病', tip: '整列不要＝線形探索 ／ 整列必須＝二分探索！' },
                exp: '未整列データに使えるのは線形探索。二分探索は<strong>事前整列（ソート）が絶対条件</strong>です！'
            },
            {
                id: 'arr-rp3', tab: '答案3：二分探索で left ← mid の罠', student: '💤 徹夜プログラマ猫の答案',
                intro: '二分探索の境界更新で無限ループに陥ってしまった！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '二分探索のループで mid ← (left + right) ÷ 2 の整数部 を計算したニャ。', isWrong: false },
                    { text: 'Target > Data[mid] のとき、左端を left ← mid に更新して次の周回へ進めたニャ！', isWrong: true },
                    { text: 'mid自身はすでに不一致と判明しているため、left ← mid + 1 にしないと無限ループの危険があるニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 無限ループを防ぐ正しい更新式を教えろ！',
                tsukkomiOpts: [
                    'midは確認済み！left ← mid + 1（逆側は right ← mid - 1）にして必ず範囲を縮めろ！',
                    'left ← left - 1 にすれば探索範囲が広がって必ず見つかる！',
                    'right ← mid + 1 に更新すれば左半分が自動的に消える！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'bin_search', name: '二分探索 +1/-1 忘れ無限ループ病', tip: 'Target > Data[mid] → left ← mid + 1 ／ Target < Data[mid] → right ← mid - 1！' },
                exp: '<code>left=4, right=5</code> のとき <code>mid=4</code> となり <code>left ← mid</code> だと一生進みません！必ず <strong>mid + 1 / mid − 1</strong>！'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '添字', text: '0始まり・要素数8個の配列の最後の添字は？', o: ['7', '8', '9', '6'], a: 0 },
                { tag: 'DNCL', text: '共通テストDNCLで「変数xに10を代入する」記号は？', o: ['x ← 10', 'x = 10', 'x == 10', '10 -> x'], a: 0 },
                { tag: 'DNCL', text: '共通テストDNCLで「xとyが等しいか比較する」記号は？', o: ['x = y', 'x ← y', 'x := y', 'x != y'], a: 0 },
                { tag: '探索', text: '配列があらかじめ整列（ソート）済みである必要がある探索法は？', o: ['二分探索', '線形探索', '全探索', '順次探索'], a: 0 },
                { tag: '二分探索', text: 'left=0, right=8 のとき (left+right)÷2 の整数部 mid は？', o: ['4', '3', '5', '8'], a: 0 },
                { tag: '二分探索', text: 'Target > Data[mid] のとき正しく更新すべき式は？', o: ['left ← mid + 1', 'right ← mid - 1', 'left ← mid - 1', 'right ← mid + 1'], a: 0 },
                { tag: '計算量', text: 'データ件数が2倍になったとき二分探索の最大比較回数は？', o: ['最大+1回', '2倍', '4倍', '半分'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 配列添字', q: '添字0始まり・要素数10個の配列 Data の末尾要素はどれ？', choices: ['① Data[10]', '② Data[9]', '③ Data[1]', '④ Data[11]'], ans: 1, exp: '0始まりなら 0〜9 の10個！Data[10] は範囲外参照エラー！' },
            { badge: 'LIVE Q2 // DNCL記号', q: '共通テスト用プログラム表記(DNCL)で「代入」と「等値比較」の組合せは？', choices: ['① 代入:= / 比較:==', '② 代入:← / 比較:=', '③ 代入:= / 比較:←', '④ 代入:→ / 比較:=='], ans: 1, exp: 'DNCLでは代入が「←」、等値比較が「=」！' },
            { badge: 'LIVE Q3 // 二分探索前提', q: '未整列のデータに対してそのまま使える探索法はどれ？', choices: ['① 二分探索のみ', '② 線形探索のみ', '③ どちらも使える', '④ どちらも使えない'], ans: 1, exp: '二分探索は事前の整列（ソート）が絶対必須！未整列OKなのは線形探索！' },
            { badge: 'LIVE Q4 // 二分探索更新', q: '昇順配列で Target > Data[mid] だったとき、次に範囲を絞る正しい更新は？', choices: ['① right ← mid - 1', '② left ← mid + 1', '③ left ← mid', '④ right ← mid'], ans: 1, exp: '目的値が中央より大きい＝右半分にある → left ← mid + 1！' },
            { badge: 'LIVE Q5 // 計算量比較', q: '1000件の昇順データから二分探索で探すとき、最大比較回数は約何回？', choices: ['① 約10回', '② 約100回', '③ 約500回', '④ 約1000回'], ans: 0, exp: '2¹⁰ = 1024 なので、1000件でも最大わずか約10回で見つかる！' }
        ]
    });

    window.appExamSuite = suite;
    const bindBtns = () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
        document.querySelectorAll('[data-suite-open="mock"]').forEach((b) => b.addEventListener('click', () => suite.openMock()));
        document.querySelectorAll('[data-suite-open="hub"]').forEach((b) => b.addEventListener('click', () => suite.openHub()));
    };
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindBtns);
    else bindBtns();
})();
