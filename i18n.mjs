export const words = {
  zh: {
    title:'量子五子棋', lang:'简体中文', tag:'zh-CN', rules:'玩法说明', board:'棋盘', close:'关闭', soundOn:'开启音效', soundOff:'关闭音效',
    duo:'双人对战', solo:'人机对战', settings:'对局设置', black:'黑方', white:'白方', bot:'电脑', you:'你',
    credit:'玩法灵感来自', unofficial:'非官方作品', intro:'棋子上的数字是它变成黑子的概率。观测时，所有棋子才会同时确定颜色。',
    chance:'变黑概率', choose:'选择棋子', placed:'已落子', place:'点击棋盘交叉点落子', strongLock:'强子不能连续使用', occupied:'此处已有棋子',
    next:'结束回合', observe:'观测', left:'剩余观测', undo:'悔棋', replay:'复盘', analysis:'分析', reset:'重开',
    turn:'{s}回合', move:'第 {n} 手', thinking:'电脑思考中', deciding:'电脑正在判断是否观测', wait:'请先完成本回合', finish:'选择观测或结束回合',
    noWin:'未分胜负', again:'继续对局', win:'{s}获胜！', draw:'和棋', rematch:'再来一局', undoNotice:'已撤回上一步',
    restore:'没有形成五连。继续后，所有棋子恢复原来的概率。', tie:'双方同时成五，观测者获胜。', line:'观测后，{s}连成了五子。', out:'双方观测次数用尽，仍未成五。', full:'棋盘已满，最终观测无人连成五子。',
    newGame:'开始新对局', cancel:'取消', confirm:'重新开始', fresh:'重开对局？', freshText:'当前棋局和复盘记录将被清空。', modeText:'切换对战模式将开始新对局，当前棋谱会被清空。', modeTitle:'切换对战模式？',
    size:'棋盘大小', first:'先手', budget:'每方观测次数', strong:'强子本色概率', weak:'普通子本色概率', defaults:'恢复默认', settingsInfo:'修改设置会开始新对局。人机模式下你始终执黑。', apply:'应用并开局',
    history:'对局复盘', exit:'返回对局', start:'开局', put:'{s}落子', pass:'{s}放弃观测', observed:'{s}观测', restored:'恢复量子状态', last:'上一步', forward:'下一步', finalObs:'终局观测',
    prediction:'观测概率分析', predInfo:'假设由{s}现在观测。模拟 5,000 次，同时成五算观测者赢。这里显示单次观测的结果概率。', empty:'还没有五颗相连的棋子，此时观测无法分出胜负。', unresolved:'未分胜负', blackWin:'黑方胜', whiteWin:'白方胜', recorded:'这一步已观测，显示当时的实际结果。',
    explain:[
      ['落子','{first}先手，双方轮流在空交叉点放一颗棋。黑方可选 {b1}% 或 {b2}%，白方可选 {w1}% 或 {w2}%。数字统一表示变成黑子的概率。'],
      ['强子限制','黑方的 {b1}% 和白方的 {w1}% 是强子。用过强子，自己下一手只能用普通子。普通子可以连续使用。'],
      ['观测','每方有 {count} 次机会，每颗菱形代表一次。落子后可观测一次或结束回合。观测时每颗棋子独立按概率变成黑或白。'],
      ['胜负','观测后，横、竖或斜向连成至少五子即获胜。双方同时成五时观测者胜。对方也可能在你的观测中获胜。没有禁手。'],
      ['继续对局','若无人获胜，所有棋子保留位置并恢复原概率，换对方落子。用完次数后只能落子，仍可在对方观测时获胜。'],
      ['网页版补充','双方次数用尽仍未分胜负则和棋。棋盘下满时，最后落子方自动获得一次免费终局观测，仍无五连则和棋。']
    ],
    source:'原视频', extra:'加赛与补充规则', inspired:'独立制作的非商业游戏，与 QuizKnock 无隶属或合作关系。'
  },
  en: {
    title:'Quantum Gomoku', lang:'English', tag:'en', rules:'How to play', board:'Board', close:'Close', soundOn:'Enable sound', soundOff:'Mute sound',
    duo:'Two players', solo:'Vs CPU', settings:'Game settings', black:'Black', white:'White', bot:'CPU', you:'You',
    credit:'Inspired by', unofficial:'Unofficial fan project', intro:'The number on each stone is its chance of turning black. All colors are revealed together when you observe.',
    chance:'Chance of black', choose:'Choose a stone', placed:'Stone placed', place:'Tap an intersection to play', strongLock:'No consecutive strong stones', occupied:'That point is occupied',
    next:'End turn', observe:'Observe', left:'Observations left', undo:'Undo', replay:'Replay', analysis:'Odds', reset:'Restart',
    turn:'{s}’s turn', move:'Move {n}', thinking:'CPU thinking', deciding:'CPU is considering observation', wait:'Finish this turn first', finish:'Observe or end your turn',
    noWin:'No five yet', again:'Continue', win:'{s} wins!', draw:'Draw', rematch:'Play again', undoNotice:'Move undone',
    restore:'No five in a row. Continue to restore all probabilities.', tie:'Both have five. The observer wins.', line:'{s} made five in a row.', out:'Neither player has observations left.', full:'No five on the final observation.',
    newGame:'New game', cancel:'Cancel', confirm:'Restart', fresh:'Restart game?', freshText:'The current position and replay will be cleared.', modeText:'Switching modes starts a new game and clears the current replay.', modeTitle:'Switch modes?',
    size:'Board size', first:'First move', budget:'Observations per side', strong:'Strong · own color', weak:'Regular · own color', defaults:'Reset defaults', settingsInfo:'Changes start a new game. You play Black against the CPU.', apply:'Start game',
    history:'Game replay', exit:'Back to game', start:'Start', put:'{s} placed', pass:'{s} passed', observed:'{s} observed', restored:'Probabilities restored', last:'Previous step', forward:'Next step', finalObs:'Final observation',
    prediction:'Observation odds', predInfo:'If {s} observes now, what could happen? These odds come from 5,000 simulations. Simultaneous fives go to the observer.', empty:'There is no line of five occupied points. Observing now cannot yield a win.', unresolved:'No winner', blackWin:'Black wins', whiteWin:'White wins', recorded:'This is the recorded outcome of this observation.',
    explain:[
      ['Place a stone','{first} starts. Take turns placing a stone on an empty intersection. Black has {b1}% and {b2}% stones. White has {w1}% and {w2}%. Each number is the chance of turning black.'],
      ['Strong stones','After playing a strong stone ({b1}% for Black or {w1}% for White), you must play a regular one on your next turn. Regular stones can be repeated.'],
      ['Observe','Each player has {count} observations, one per diamond. After placing, observe once or end your turn. Every stone independently turns black or white according to its probability.'],
      ['Win','Five or more of one color in a row, column or diagonal after observation wins. If both win, the observer takes it. Your opponent can win on your observation. There are no forbidden patterns.'],
      ['Continue','If neither wins, all stones stay in place and regain their probabilities. Play passes to the other side. With no observations left, you can still place stones and win when your opponent observes.'],
      ['Web edition','Running out of observations on both sides without a winner is a draw. Filling the board triggers a free final observation by the last player. No five means a draw.']
    ],
    source:'Original video', extra:'Extra match', inspired:'An independent, non-commercial game, unaffiliated with QuizKnock.'
  },
  ja: {
    title:'量子五目並べ', lang:'日本語', tag:'ja', rules:'遊び方', board:'盤面', close:'閉じる', soundOn:'効果音をオン', soundOff:'効果音をオフ',
    duo:'ふたり対戦', solo:'CPU 対戦', settings:'対局設定', black:'黒', white:'白', bot:'CPU', you:'あなた',
    credit:'着想元', unofficial:'非公式ファン作品', intro:'石の数字は黒になる確率です。観測すると、すべての石の色が一斉に決まります。',
    chance:'黒になる確率', choose:'石を選ぶ', placed:'着手済み', place:'盤上の交点をタップして着手', strongLock:'強い石は連続で使えません', occupied:'すでに石があります',
    next:'手番を終える', observe:'観測する', left:'残りの観測回数', undo:'待った', replay:'棋譜', analysis:'分析', reset:'やり直す',
    turn:'{s}の手番', move:'{n} 手目', thinking:'CPU 思考中', deciding:'CPU が観測を検討中', wait:'手番を終えてください', finish:'観測するか、手番を終えてください',
    noWin:'五目は未成立', again:'対局を続ける', win:'{s}の勝ち！', draw:'引き分け', rematch:'もう一局', undoNotice:'一手戻しました',
    restore:'五目は揃いませんでした。続けると石は元の確率に戻ります。', tie:'両方が揃ったため、観測者の勝ちです。', line:'観測の結果、{s}が五目を揃えました。', out:'両者とも観測を使い切りました。', full:'満局時の最終観測で五目が揃いませんでした。',
    newGame:'新しい対局', cancel:'キャンセル', confirm:'やり直す', fresh:'最初からやり直しますか？', freshText:'現在の対局と棋譜は消去されます。', modeText:'モードを変えると現在の棋譜を消去し、新しい対局を始めます。', modeTitle:'モードを変更しますか？',
    size:'盤の大きさ', first:'先手', budget:'各自の観測回数', strong:'強い石が自分の色になる確率', weak:'通常の石が自分の色になる確率', defaults:'初期設定に戻す', settingsInfo:'設定を適用すると新しい対局が始まります。CPU 対戦ではあなたが黒です。', apply:'対局開始',
    history:'棋譜の再生', exit:'対局に戻る', start:'対局開始', put:'{s}が着手', pass:'{s}は観測せず', observed:'{s}が観測', restored:'確率を復元', last:'一つ前', forward:'一つ先', finalObs:'最終観測',
    prediction:'観測確率の分析', predInfo:'今、{s}が観測した場合の結果を 5,000 回のシミュレーションで推定します。同時に揃うと観測者の勝ちです。', empty:'石が五つ並んでいないので、今は観測しても勝敗が決まりません。', unresolved:'勝敗がつかない', blackWin:'黒の勝ち', whiteWin:'白の勝ち', recorded:'この観測で実際に出た結果です。',
    explain:[
      ['石を置く','{first}が先手です。交互に空いている交点に石を置きます。黒は {b1}% と {b2}%、白は {w1}% と {w2}% を使えます。数字は黒になる確率です。'],
      ['強い石の制限','黒の {b1}% と白の {w1}% は強い石です。強い石を使った次の自分の手番では通常の石を使います。通常の石は連続で使えます。'],
      ['観測','観測は各自 {count} 回まで。ひし形一つが 1 回分です。石を置いた後、一度観測するか、手番を終えます。観測すると、各石の色が確率に従って独立に決まります。'],
      ['勝敗','観測時、縦・横・斜めのどれかに同色の石が五つ以上並べば勝ちです。両者が同時に揃った場合は観測者の勝ちです。自分の観測で負けることもあります。禁じ手はありません。'],
      ['対局の続行','五目が揃わなければすべての石は位置を保ったまま元の確率に戻り、相手の手番になります。観測を使い切っても着手でき、相手の観測で勝つこともあります。'],
      ['ウェブ版の追加ルール','両者が観測を使い切っても勝負がつかない場合は引き分けです。盤が埋まると最後に置いた人が追加で最終観測を行い、五目が揃わなければ引き分けです。']
    ],
    source:'元動画', extra:'延長戦・補足ルール', inspired:'本作は非営利で制作した非公式作品であり、QuizKnock とは関係ありません。'
  }
};
