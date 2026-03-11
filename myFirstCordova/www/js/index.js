// Cordova では、端末機能や Cordova の仕組みが使える状態になるまで
// 少し待つ必要があります。
// その「使えるようになったタイミング」が deviceready です。
document.addEventListener('deviceready', onDeviceReady, false);



function onDeviceReady() {
  // HTML 側に置いた「APIから取得する」ボタンを取得しています。
  // index.html の中の id="loadButton" を探しています。
  const loadButton = document.getElementById('loadButton');

  // ボタンが押されたときに loadWalkRecords() を呼ぶ設定です。
  // Flutter でいう onPressed に近い役割です。
  loadButton.addEventListener('click', loadWalkRecords);
}



async function loadWalkRecords() {
  // 画面上の「状態表示」用の要素を取得しています。
  // ここに「取得中です...」や「エラー: Failed to fetch」などを表示します。
  const statusEl = document.getElementById('status');

  // APIから取得した一覧を並べる表示領域です。
  // ここに1件ずつカードを追加していきます。
  const recordListEl = document.getElementById('recordList');

  // 通信開始時に、ユーザーに「今取得中」であることを見せています。
  statusEl.textContent = '取得中です...';

  // ボタンを押すたびに前回の一覧が残らないように、
  // 一度中身を空にしています。
  recordListEl.innerHTML = '';

  try {
    // ここが今回のサンプルの中心です。
    // API に対して POST リクエストを送っています。
    //
    // 今回は headers や body をあえて付けていません。
    // これは、最初に 'Content-Type': 'application/json' を付けた版で
    // Failed to fetch になっていたためです。
    //
    // WebView / CORS / プリフライト(OPTIONS)の影響を減らすために、
    // 「まずは最小のPOSTだけ送る」形にしてあります。
    const response = await fetch('http://toyohide.work/BrainLog/api/getWalkRecord2', {
      method: 'POST'
    });

    // HTTPステータスが 200系 以外なら、ここでエラーにします。
    // たとえば 404 や 500 のときに、わかりやすく失敗させるためです。
    if (!response.ok) {
      throw new Error(`HTTPエラー: ${response.status}`);
    }

    // サーバーから返ってきたレスポンス本文を JSON として解析します。
    // 今回のAPIは配列形式のJSONを返す想定です。
    const data = await response.json();

    // 開発中の確認用です。
    // Chrome DevTools や inspect を使ったときに中身を確認しやすくします。
    console.log('取得データ:', data);

    // 返却値が配列であることを確認しています。
    // もし API の仕様変更などでオブジェクトや文字列が返ってきた場合、
    // ここで気づけるようにしています。
    if (!Array.isArray(data)) {
      throw new Error('返却値が配列ではありません');
    }

    // 配列が空だった場合の表示です。
    // エラーではなく「0件だった」という扱いにしています。
    if (data.length === 0) {
      statusEl.textContent = 'データが0件でした';
      return;
    }

    // 正常取得できた件数を画面上に表示します。
    statusEl.textContent = `${data.length}件取得しました`;

    // 取得した配列の各要素を1件ずつ画面に追加していきます。
    data.forEach((item) => {
      // 1件分を表示する箱(div)を新しく作っています。
      const card = document.createElement('div');

      // index.html 側で定義している CSS クラスを付けています。
      // 枠線・余白・角丸などの見た目は .record-card に任せています。
      card.className = 'record-card';

      // 1件分の表示内容を HTML 文字列で組み立てています。
      //
      // ?? '' は、もし値が null や undefined でも空文字にして
      // 画面表示が壊れないようにするためです。
      //
      // String(...) は、数字を文字列として安全に表示するためです。
      //
      // escapeHtml(...) は、HTMLとして解釈されてしまう危険な文字を
      // 無害化するためです。
      card.innerHTML = `
        <div class="record-date">${escapeHtml(item.date ?? '')}</div>
        <div class="record-row">step: ${escapeHtml(String(item.step ?? ''))}</div>
        <div class="record-row">distance: ${escapeHtml(String(item.distance ?? ''))}</div>
        <div class="record-row">timeplace: ${escapeHtml(item.timeplace ?? '')}</div>
        <div class="record-row">temple: ${escapeHtml(item.temple ?? '')}</div>
        <div class="record-row">mercari: ${escapeHtml(item.mercari ?? '')}</div>
        <div class="record-row">train: ${escapeHtml(item.train ?? '')}</div>
        <div class="record-row">spend: ${escapeHtml(item.spend ?? '')}</div>
      `;

      // 作ったカードを一覧表示領域の末尾に追加しています。
      // これを data の件数分繰り返すことで一覧になります。
      recordListEl.appendChild(card);
    });
  } catch (error) {
    // 通信エラー、JSON解析エラー、その他例外が起きたときにここへ来ます。
    // コンソールにも出しつつ、画面にも表示するようにしています。
    console.error(error);
    statusEl.textContent = `エラー: ${error.message}`;
  }
}



function escapeHtml(value) {
  // まず必ず文字列に変換します。
  // 数字や null 系が来ても replaceAll を安全に使えるようにするためです。
  return String(value)
    // HTMLで特別な意味を持つ文字をエスケープしています。
    // これをしないと、値の中に <script> などが入っていた場合に危険です。
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
