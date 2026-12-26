
(function(){
"use strict";
if(window.__STUDIO_ACCT__)return; window.__STUDIO_ACCT__=1;
var DB="https://arcade-drive-default-rtdb.firebaseio.com";
var IDKEY="arcade-leaderboard-v1", METAKEY="studio-acct-meta-v1";
var SSALT="studio-sync-v1:", ASALT="arcade-sync-v1:";
var T={
 "nameEmpty": {
  "ja": "名前を入力してください。",
  "en": "Please enter a name.",
  "ko": "이름을 입력해 주세요.",
  "zh": "请输入名字。",
  "zht": "請輸入名稱。",
  "es": "Escribe un nombre.",
  "fr": "Entre un nom.",
  "de": "Bitte gib einen Namen ein.",
  "pt": "Digite um nome.",
  "it": "Inserisci un nome."
 },
 "nameLong": {
  "ja": "名前は20文字までです。",
  "en": "Names are up to 20 characters.",
  "ko": "이름은 20자까지입니다.",
  "zh": "名字最多 20 个字。",
  "zht": "名稱最多 20 個字。",
  "es": "El nombre admite hasta 20 caracteres.",
  "fr": "20 caractères maximum.",
  "de": "Namen dürfen höchstens 20 Zeichen lang sein.",
  "pt": "O nome pode ter até 20 caracteres.",
  "it": "Il nome può avere al massimo 20 caratteri."
 },
 "nameNg": {
  "ja": "その名前は使えません。別の名前にしてください。",
  "en": "That name can't be used. Please pick another.",
  "ko": "그 이름은 사용할 수 없습니다. 다른 이름으로 해 주세요.",
  "zh": "这个名字不能用，请换一个。",
  "zht": "這個名稱不能用，請換一個。",
  "es": "Ese nombre no se puede usar. Elige otro.",
  "fr": "Ce nom ne peut pas être utilisé. Choisis-en un autre.",
  "de": "Dieser Name ist nicht erlaubt. Bitte wähle einen anderen.",
  "pt": "Esse nome não pode ser usado. Escolha outro.",
  "it": "Quel nome non può essere usato. Scegline un altro."
 },
 "checking": {
  "ja": "確認中…",
  "en": "Checking…",
  "ko": "확인 중…",
  "zh": "确认中…",
  "zht": "確認中…",
  "es": "Comprobando…",
  "fr": "Vérification…",
  "de": "Prüfe…",
  "pt": "Verificando…",
  "it": "Verifica…"
 },
 "netErr": {
  "ja": "通信できませんでした。接続を確認して、もう一度お試しください。",
  "en": "Couldn't reach the server. Check your connection and try again.",
  "ko": "서버에 연결할 수 없습니다. 연결을 확인하고 다시 시도해 주세요.",
  "zh": "无法连接服务器。请检查网络后重试。",
  "zht": "無法連線到伺服器。請檢查網路後重試。",
  "es": "No se pudo contactar el servidor. Revisa tu conexión e inténtalo de nuevo.",
  "fr": "Serveur injoignable. Vérifie ta connexion et réessaie.",
  "de": "Server nicht erreichbar. Prüfe die Verbindung und versuch es erneut.",
  "pt": "Não foi possível contatar o servidor. Verifique a conexão e tente de novo.",
  "it": "Server non raggiungibile. Controlla la connessione e riprova."
 },
 "codeEmpty": {
  "ja": "引き継ぎコードを入力してください。",
  "en": "Please enter a transfer code.",
  "ko": "인계 코드를 입력해 주세요.",
  "zh": "请输入转移代码。",
  "zht": "請輸入轉移代碼。",
  "es": "Escribe un código de transferencia.",
  "fr": "Entre un code de transfert.",
  "de": "Bitte gib einen Übertragungscode ein.",
  "pt": "Digite um código de transferência.",
  "it": "Inserisci un codice di trasferimento."
 },
 "codeShort": {
  "ja": "コードは4文字以上で入力してください。",
  "en": "Codes are at least 4 characters.",
  "ko": "코드는 4자 이상이어야 합니다.",
  "zh": "代码至少需要 4 个字符。",
  "zht": "代碼至少需要 4 個字元。",
  "es": "El código debe tener al menos 4 caracteres.",
  "fr": "Le code doit faire au moins 4 caractères.",
  "de": "Codes brauchen mindestens 4 Zeichen.",
  "pt": "O código precisa de pelo menos 4 caracteres.",
  "it": "Il codice deve avere almeno 4 caratteri."
 },
 "codeShort8": {
  "ja": "新しいコードは8文字以上で入力してください。",
  "en": "New codes are at least 8 characters.",
  "ko": "새 코드는 8자 이상이어야 합니다.",
  "zh": "新代码至少需要 8 个字符。",
  "zht": "新代碼至少需要 8 個字元。",
  "es": "El código nuevo debe tener al menos 8 caracteres.",
  "fr": "Le nouveau code doit faire au moins 8 caractères.",
  "de": "Neue Codes brauchen mindestens 8 Zeichen.",
  "pt": "O código novo precisa de pelo menos 8 caracteres.",
  "it": "Il nuovo codice deve avere almeno 8 caratteri."
 },
 "codeDelFail": {
  "ja": "コードは変更できましたが、古いコードの削除に失敗しました。もう一度変更をお試しください。",
  "en": "Your code was changed, but deleting the old code failed. Please try changing it again.",
  "ko": "코드는 변경했지만 이전 코드를 삭제하지 못했습니다. 다시 변경해 주세요.",
  "zh": "代码已更改，但旧代码删除失败。请再次尝试更改。",
  "zht": "代碼已變更，但舊代碼刪除失敗。請再次嘗試變更。",
  "es": "El código cambió, pero no se pudo eliminar el anterior. Intenta cambiarlo de nuevo.",
  "fr": "Le code a changé, mais la suppression de l'ancien a échoué. Réessaie de le modifier.",
  "de": "Dein Code wurde geändert, aber das Löschen des alten Codes ist fehlgeschlagen. Bitte ändere ihn erneut.",
  "pt": "Seu código foi alterado, mas excluir o código antigo falhou. Tente alterá-lo de novo.",
  "it": "Il codice è stato modificato, ma l'eliminazione del vecchio codice non è riuscita. Prova a modificarlo di nuovo."
 },
 "codeLong": {
  "ja": "コードは20文字までです。",
  "en": "Codes are up to 20 characters.",
  "ko": "코드는 20자까지입니다.",
  "zh": "代码最多 20 个字符。",
  "zht": "代碼最多 20 個字元。",
  "es": "El código admite hasta 20 caracteres.",
  "fr": "20 caractères maximum pour le code.",
  "de": "Codes dürfen höchstens 20 Zeichen lang sein.",
  "pt": "O código pode ter até 20 caracteres.",
  "it": "Il codice può avere al massimo 20 caratteri."
 },
 "codeChars": {
  "ja": "コードに使えるのは英字・数字・ハイフン・アンダースコアだけです。",
  "en": "Codes can only use letters, digits, hyphens and underscores.",
  "ko": "코드에는 영문자·숫자·하이픈·밑줄만 사용할 수 있습니다.",
  "zh": "代码只能使用字母、数字、连字符和下划线。",
  "zht": "代碼只能使用字母、數字、連字號和底線。",
  "es": "El código solo puede usar letras, dígitos, guiones y guiones bajos.",
  "fr": "Le code n'accepte que lettres, chiffres, tirets et tirets bas.",
  "de": "Codes dürfen nur Buchstaben, Ziffern, Bindestriche und Unterstriche enthalten.",
  "pt": "O código só pode usar letras, dígitos, hífens e sublinhados.",
  "it": "Il codice può usare solo lettere, cifre, trattini e trattini bassi."
 },
 "codeTaken": {
  "ja": "そのコードは使われています",
  "en": "That code is already in use.",
  "ko": "그 코드는 이미 사용 중입니다.",
  "zh": "该代码已被使用。",
  "zht": "該代碼已被使用。",
  "es": "Ese código ya está en uso.",
  "fr": "Ce code est déjà utilisé.",
  "de": "Dieser Code wird bereits verwendet.",
  "pt": "Esse código já está em uso.",
  "it": "Quel codice è già in uso."
 },
 "codeSame": {
  "ja": "今のコードと同じです。別のコードにしてください。",
  "en": "That's your current code — pick a different one.",
  "ko": "현재 코드와 같습니다. 다른 코드로 해 주세요.",
  "zh": "这就是你现在的代码，请换一个。",
  "zht": "這就是你現在的代碼，請換一個。",
  "es": "Es tu código actual: elige otro.",
  "fr": "C'est ton code actuel — choisis-en un autre.",
  "de": "Das ist dein aktueller Code — wähle einen anderen.",
  "pt": "Esse é o seu código atual — escolha outro.",
  "it": "È il tuo codice attuale: scegline un altro."
 },
 "codeChanged": {
  "ja": "コードを変更しました。",
  "en": "Your code has been changed.",
  "ko": "코드를 변경했습니다.",
  "zh": "代码已更改。",
  "zht": "代碼已變更。",
  "es": "Tu código ha cambiado.",
  "fr": "Ton code a été modifié.",
  "de": "Dein Code wurde geändert.",
  "pt": "Seu código foi alterado.",
  "it": "Il tuo codice è stato modificato."
 },
 "noCode": {
  "ja": "（未設定）",
  "en": "(not set)",
  "ko": "(미설정)",
  "zh": "(未设置)",
  "zht": "(未設定)",
  "es": "(sin definir)",
  "fr": "(non défini)",
  "de": "(nicht festgelegt)",
  "pt": "(não definido)",
  "it": "(non impostato)"
 },
 "showCode": {
  "ja": "表示する",
  "en": "Show",
  "ko": "표시",
  "zh": "显示",
  "zht": "顯示",
  "es": "Mostrar",
  "fr": "Afficher",
  "de": "Zeigen",
  "pt": "Mostrar",
  "it": "Mostra"
 },
 "hideCode": {
  "ja": "隠す",
  "en": "Hide",
  "ko": "숨기기",
  "zh": "隐藏",
  "zht": "隱藏",
  "es": "Ocultar",
  "fr": "Masquer",
  "de": "Verbergen",
  "pt": "Ocultar",
  "it": "Nascondi"
 },
 "copyCode": {
  "ja": "コピー",
  "en": "Copy",
  "ko": "복사",
  "zh": "复制",
  "zht": "複製",
  "es": "Copiar",
  "fr": "Copier",
  "de": "Kopieren",
  "pt": "Copiar",
  "it": "Copia"
 },
 "copied": {
  "ja": "コピーしました",
  "en": "Copied",
  "ko": "복사했습니다",
  "zh": "已复制",
  "zht": "已複製",
  "es": "Copiado",
  "fr": "Copié",
  "de": "Kopiert",
  "pt": "Copiado",
  "it": "Copiato"
 },
 "loginBad": {
  "ja": "そのコードは見つかりませんでした。入力を確認してください。",
  "en": "That code wasn't found. Please check what you entered.",
  "ko": "그 코드를 찾을 수 없습니다. 입력을 확인해 주세요.",
  "zh": "找不到该代码。请检查输入。",
  "zht": "找不到該代碼。請檢查輸入。",
  "es": "No se encontró ese código. Revisa lo que escribiste.",
  "fr": "Code introuvable. Vérifie ta saisie.",
  "de": "Dieser Code wurde nicht gefunden. Prüfe deine Eingabe.",
  "pt": "Esse código não foi encontrado. Verifique o que digitou.",
  "it": "Codice non trovato. Controlla l'inserimento."
 },
 "loginOk": {
  "ja": "{name} としてログインしました。",
  "en": "Logged in as {name}.",
  "ko": "{name}(으)로 로그인했습니다.",
  "zh": "已以 {name} 登录。",
  "zht": "已以 {name} 登入。",
  "es": "Sesión iniciada como {name}.",
  "fr": "Connecté en tant que {name}.",
  "de": "Angemeldet als {name}.",
  "pt": "Você entrou como {name}.",
  "it": "Accesso come {name}."
 },
 "loginNameMismatch": {
  "ja": "そのコードのアカウント名と一致しません。名前を確認してください。",
  "en": "That name doesn't match the account for this code. Please check the name.",
  "ko": "그 코드의 계정 이름과 일치하지 않습니다. 이름을 확인해 주세요.",
  "zh": "该名称与此代码的账户不一致。请检查名称。",
  "zht": "該名稱與此代碼的帳戶不一致。請檢查名稱。",
  "es": "Ese nombre no coincide con la cuenta de este código. Revisa el nombre.",
  "fr": "Ce nom ne correspond pas au compte de ce code. Vérifie le nom.",
  "de": "Dieser Name stimmt nicht mit dem Konto für diesen Code überein. Prüfe den Namen.",
  "pt": "Esse nome não corresponde à conta deste código. Verifique o nome.",
  "it": "Il nome non corrisponde all'account di questo codice. Controlla il nome."
 },
 "acctLoggedIn": {
  "ja": "{name} でログイン中です。セーブデータはクラウドと同期されます。",
  "en": "Logged in as {name}. Your save data syncs with the cloud.",
  "ko": "{name}(으)로 로그인 중입니다. 저장 데이터가 클라우드와 동기화됩니다.",
  "zh": "已以 {name} 登录。存档数据会与云端同步。",
  "zht": "已以 {name} 登入。存檔資料會與雲端同步。",
  "es": "Sesión iniciada como {name}. Tus datos guardados se sincronizan con la nube.",
  "fr": "Connecté en tant que {name}. Tes données de sauvegarde se synchronisent avec le cloud.",
  "de": "Angemeldet als {name}. Deine Speicherdaten werden mit der Cloud synchronisiert.",
  "pt": "Você entrou como {name}. Seus dados salvos sincronizam com a nuvem.",
  "it": "Accesso come {name}. I tuoi dati di salvataggio si sincronizzano con il cloud."
 },
 "recoverOk": {
  "ja": "コードを確認しました。この端末でも表示・変更できます。",
  "en": "Code confirmed — you can now view and change it on this device.",
  "ko": "코드를 확인했습니다. 이 기기에서도 표시·변경할 수 있습니다.",
  "zh": "代码已确认。现在也可以在此设备上查看和更改。",
  "zht": "代碼已確認。現在也可以在此裝置上檢視和變更。",
  "es": "Código confirmado: ahora puedes verlo y cambiarlo en este dispositivo.",
  "fr": "Code confirmé — tu peux maintenant l'afficher et le modifier sur cet appareil.",
  "de": "Code bestätigt — du kannst ihn jetzt auf diesem Gerät ansehen und ändern.",
  "pt": "Código confirmado — agora você pode vê-lo e alterá-lo neste dispositivo.",
  "it": "Codice confermato: ora puoi vederlo e modificarlo su questo dispositivo."
 },
 "recoverBad": {
  "ja": "そのコードはあなたのものではありませんでした。入力を確認してください。",
  "en": "That code doesn't belong to your account. Please check what you entered.",
  "ko": "그 코드는 당신의 것이 아닙니다. 입력을 확인해 주세요.",
  "zh": "该代码不属于你的账号。请检查输入。",
  "zht": "該代碼不屬於你的帳號。請檢查輸入。",
  "es": "Ese código no pertenece a tu cuenta. Revisa lo que escribiste.",
  "fr": "Ce code n'appartient pas à ton compte. Vérifie ta saisie.",
  "de": "Dieser Code gehört nicht zu deinem Konto. Prüfe deine Eingabe.",
  "pt": "Esse código não pertence à sua conta. Verifique o que digitou.",
  "it": "Quel codice non appartiene al tuo account. Controlla l'inserimento."
 },
 "logoutYes": {
  "ja": "ログアウトする",
  "en": "Log out",
  "ko": "로그아웃",
  "zh": "退出登录",
  "zht": "登出",
  "es": "Cerrar sesión",
  "fr": "Se déconnecter",
  "de": "Abmelden",
  "pt": "Sair da conta",
  "it": "Esci dall'account"
 },
 "logoutNo": {
  "ja": "やめる",
  "en": "Cancel",
  "ko": "취소",
  "zh": "取消",
  "zht": "取消",
  "es": "Cancelar",
  "fr": "Annuler",
  "de": "Abbrechen",
  "pt": "Cancelar",
  "it": "Annulla"
 },
 "logoutCodeBtn": {
  "ja": "引き継ぎコードを表示",
  "en": "Show transfer code",
  "ko": "인계 코드 표시",
  "zh": "显示转移代码",
  "zht": "顯示轉移代碼",
  "es": "Mostrar código de transferencia",
  "fr": "Afficher le code de transfert",
  "de": "Übertragungscode anzeigen",
  "pt": "Mostrar código de transferência",
  "it": "Mostra codice di trasferimento"
 },
 "acct": {
  "ja": "アカウント",
  "en": "Account",
  "ko": "계정",
  "zh": "账户",
  "zht": "帳戶",
  "es": "Cuenta",
  "fr": "Compte",
  "de": "Konto",
  "pt": "Conta",
  "it": "Account"
 },
 "notLoggedIn": {
  "ja": "ログインしていません",
  "en": "Not logged in",
  "ko": "로그인하지 않음",
  "zh": "未登录",
  "zht": "未登入",
  "es": "Sin sesión iniciada",
  "fr": "Non connecté",
  "de": "Nicht angemeldet",
  "pt": "Sessão não iniciada",
  "it": "Accesso non effettuato"
 },
 "guestNote": {
  "ja": "ログインすると、STUDIOの各ページのデータ（FILMの記録、HANDSのマイリストなど）がアカウントに保存され、別の端末でも同じデータで使えます。ログインしなくても、データはこの端末に保存されます。",
  "en": "Log in to save your STUDIO data (FILM records, your HANDS list, and more) to your account, so the same data is there on another device. Without logging in, data is still saved on this device.",
  "ko": "로그인하면 STUDIO 각 페이지의 데이터(FILM 기록, HANDS 마이리스트 등)가 계정에 저장되어 다른 기기에서도 같은 데이터로 사용할 수 있습니다. 로그인하지 않아도 데이터는 이 기기에 저장됩니다.",
  "zh": "登录后，STUDIO 各页面的数据（FILM 记录、HANDS 我的列表等）会保存到您的账户，在其他设备上也能使用相同数据。不登录时，数据仍会保存在本设备上。",
  "zht": "登入後，STUDIO 各頁面的資料（FILM 記錄、HANDS 我的清單等）會保存到您的帳戶，在其他裝置上也能使用相同資料。不登入時，資料仍會保存在本裝置上。",
  "es": "Inicia sesión para guardar tus datos de STUDIO (registros de FILM, tu lista de HANDS y más) en tu cuenta y usar los mismos datos en otro dispositivo. Sin iniciar sesión, los datos se guardan en este dispositivo.",
  "fr": "Connectez-vous pour enregistrer vos données STUDIO (vos fiches FILM, votre liste HANDS, etc.) sur votre compte et les retrouver sur un autre appareil. Sans connexion, les données restent sur cet appareil.",
  "de": "Melde dich an, um deine STUDIO-Daten (FILM-Einträge, deine HANDS-Liste und mehr) in deinem Konto zu speichern und auf einem anderen Gerät dieselben Daten zu nutzen. Ohne Anmeldung bleiben die Daten auf diesem Gerät.",
  "pt": "Inicie sessão para guardar os seus dados do STUDIO (registos do FILM, a sua lista do HANDS e mais) na sua conta e usar os mesmos dados noutro dispositivo. Sem iniciar sessão, os dados ficam neste dispositivo.",
  "it": "Accedi per salvare i tuoi dati STUDIO (schede FILM, la tua lista HANDS e altro) sul tuo account e ritrovarli su un altro dispositivo. Senza accesso, i dati restano su questo dispositivo."
 },
 "createTitle": {
  "ja": "アカウントを作る",
  "en": "Create an account",
  "ko": "계정 만들기",
  "zh": "创建账户",
  "zht": "建立帳戶",
  "es": "Crear una cuenta",
  "fr": "Créer un compte",
  "de": "Konto erstellen",
  "pt": "Criar uma conta",
  "it": "Crea un account"
 },
 "createNote": {
  "ja": "名前と引き継ぎコードを決めてください。ARCADEと同じアカウントで、STUDIOのデータが端末をまたいで引き継がれます。",
  "en": "Choose a name and a transfer code. It is the same account as ARCADE, and your STUDIO data carries over across devices.",
  "ko": "이름과 인계 코드를 정하세요. ARCADE와 같은 계정으로, STUDIO 데이터가 기기 간에 이어집니다.",
  "zh": "请设置名称和继承代码。与 ARCADE 使用同一账户，STUDIO 数据可在设备之间继承。",
  "zht": "請設定名稱和繼承代碼。與 ARCADE 使用同一帳戶，STUDIO 資料可在裝置之間繼承。",
  "es": "Elige un nombre y un código de transferencia. Es la misma cuenta que ARCADE, y tus datos de STUDIO se transfieren entre dispositivos.",
  "fr": "Choisissez un nom et un code de transfert. C'est le même compte qu'ARCADE, et vos données STUDIO vous suivent d'un appareil à l'autre.",
  "de": "Wähle einen Namen und einen Übertragungscode. Es ist dasselbe Konto wie bei ARCADE, und deine STUDIO-Daten ziehen mit auf andere Geräte.",
  "pt": "Escolha um nome e um código de transferência. É a mesma conta do ARCADE, e os seus dados do STUDIO acompanham-no entre dispositivos.",
  "it": "Scegli un nome e un codice di trasferimento. È lo stesso account di ARCADE e i tuoi dati STUDIO ti seguono tra dispositivi."
 },
 "codeNote": {
  "ja": "コードは英字・数字・ハイフン・アンダースコア（8〜20文字）。このコードが、別の端末であなたになるための鍵です。推測されにくいものを選び、他人に教えたり、失くしたりしないでください。",
  "en": "Codes use letters, digits, hyphens and underscores (8–20 characters). This code is the key that makes another device yours. Pick one that is hard to guess, never tell anyone, and do not lose it.",
  "ko": "코드는 영문, 숫자, 하이픈, 밑줄(8~20자)을 사용할 수 있습니다. 이 코드는 다른 기기에서 당신이 되기 위한 열쇠입니다. 추측하기 어려운 것을 고르고, 남에게 알려주거나 잃어버리지 마세요.",
  "zh": "代码可使用字母、数字、连字符和下划线（8–20 个字符）。此代码是在其他设备上证明您身份的钥匙。请选择难以猜测的代码，不要告诉他人，也不要丢失。",
  "zht": "代碼可使用字母、數字、連字號和底線（8–20 個字元）。此代碼是在其他裝置上證明您身分的鑰匙。請選擇難以猜測的代碼，不要告訴他人，也不要遺失。",
  "es": "El código usa letras, dígitos, guiones y guiones bajos (8–20 caracteres). Es la llave que hace tuyo otro dispositivo. Elige uno difícil de adivinar, no se lo digas a nadie y no lo pierdas.",
  "fr": "Le code utilise lettres, chiffres, tirets et tirets bas (8 à 20 caractères). C'est la clé qui fait d'un autre appareil le vôtre. Choisissez-en un difficile à deviner, ne le dites à personne et ne le perdez pas.",
  "de": "Codes bestehen aus Buchstaben, Ziffern, Bindestrichen und Unterstrichen (8–20 Zeichen). Dieser Code ist der Schlüssel, der ein anderes Gerät zu deinem macht. Wähle einen, der schwer zu erraten ist, sage ihn niemandem und verliere ihn nicht.",
  "pt": "O código usa letras, dígitos, hífenes e sublinhados (8–20 caracteres). É a chave que torna outro dispositivo seu. Escolha um difícil de adivinhar, não o diga a ninguém e não o perca.",
  "it": "Il codice usa lettere, cifre, trattini e trattini bassi (8–20 caratteri). È la chiave che rende tuo un altro dispositivo. Scegline uno difficile da indovinare, non dirlo a nessuno e non perderlo."
 },
 "loginTitle": {
  "ja": "アカウントでログイン",
  "en": "Log in with your account",
  "ko": "계정으로 로그인",
  "zh": "使用账户登录",
  "zht": "使用帳戶登入",
  "es": "Iniciar sesión con tu cuenta",
  "fr": "Se connecter avec votre compte",
  "de": "Mit deinem Konto anmelden",
  "pt": "Iniciar sessão com a sua conta",
  "it": "Accedi con il tuo account"
 },
 "loginNote": {
  "ja": "別の端末で作ったアカウントの名前と引き継ぎコードを入れると、この端末でも同じデータで使えます。両方の端末のデータは合わさります。",
  "en": "Enter the name and transfer code of an account you made on another device, and this device will use the same data. Data from both devices is combined.",
  "ko": "다른 기기에서 만든 계정의 이름과 인계 코드를 입력하면 이 기기에서도 같은 데이터로 사용할 수 있습니다. 두 기기의 데이터는 합쳐집니다.",
  "zh": "输入您在其他设备上创建的账户名称和继承代码，本设备即可使用相同数据。两台设备的数据会合并。",
  "zht": "輸入您在其他裝置上建立的帳戶名稱和繼承代碼，本裝置即可使用相同資料。兩台裝置的資料會合併。",
  "es": "Introduce el nombre y el código de transferencia de una cuenta creada en otro dispositivo y este dispositivo usará los mismos datos. Los datos de ambos dispositivos se combinan.",
  "fr": "Entrez le nom et le code de transfert d'un compte créé sur un autre appareil, et cet appareil utilisera les mêmes données. Les données des deux appareils sont combinées.",
  "de": "Gib den Namen und den Übertragungscode eines Kontos ein, das du auf einem anderen Gerät erstellt hast, und dieses Gerät nutzt dieselben Daten. Die Daten beider Geräte werden zusammengeführt.",
  "pt": "Introduza o nome e o código de transferência de uma conta criada noutro dispositivo e este dispositivo usará os mesmos dados. Os dados dos dois dispositivos são combinados.",
  "it": "Inserisci il nome e il codice di trasferimento di un account creato su un altro dispositivo e questo dispositivo userà gli stessi dati. I dati di entrambi i dispositivi vengono uniti."
 },
 "namePh": {
  "ja": "名前（1〜20文字）",
  "en": "Name (1–20 characters)",
  "ko": "이름(1~20자)",
  "zh": "名称（1–20 个字符）",
  "zht": "名稱（1–20 個字元）",
  "es": "Nombre (1–20 caracteres)",
  "fr": "Nom (1 à 20 caractères)",
  "de": "Name (1–20 Zeichen)",
  "pt": "Nome (1–20 caracteres)",
  "it": "Nome (1–20 caratteri)"
 },
 "codePh": {
  "ja": "引き継ぎコード（8〜20文字）",
  "en": "Transfer code (8–20 characters)",
  "ko": "인계 코드(8~20자)",
  "zh": "继承代码（8–20 个字符）",
  "zht": "繼承代碼（8–20 個字元）",
  "es": "Código de transferencia (8–20)",
  "fr": "Code de transfert (8 à 20 caractères)",
  "de": "Übertragungscode (8–20 Zeichen)",
  "pt": "Código de transferência (8–20)",
  "it": "Codice di trasferimento (8–20)"
 },
 "codePhLogin": {
  "ja": "引き継ぎコード",
  "en": "Transfer code",
  "ko": "인계 코드",
  "zh": "继承代码",
  "zht": "繼承代碼",
  "es": "Código de transferencia",
  "fr": "Code de transfert",
  "de": "Übertragungscode",
  "pt": "Código de transferência",
  "it": "Codice di trasferimento"
 },
 "newCodePh": {
  "ja": "新しいコード（8〜20文字）",
  "en": "New code (8–20 characters)",
  "ko": "새 코드(8~20자)",
  "zh": "新代码（8–20 个字符）",
  "zht": "新代碼（8–20 個字元）",
  "es": "Código nuevo (8–20)",
  "fr": "Nouveau code (8 à 20)",
  "de": "Neuer Code (8–20 Zeichen)",
  "pt": "Novo código (8–20)",
  "it": "Nuovo codice (8–20)"
 },
 "randomBtn": {
  "ja": "ランダムで作る",
  "en": "Random",
  "ko": "무작위로 만들기",
  "zh": "随机生成",
  "zht": "隨機產生",
  "es": "Aleatorio",
  "fr": "Aléatoire",
  "de": "Zufällig",
  "pt": "Aleatório",
  "it": "Casuale"
 },
 "renameBtn": {
  "ja": "名前を変更する",
  "en": "Change name",
  "ko": "이름 변경",
  "zh": "修改名称",
  "zht": "修改名稱",
  "es": "Cambiar nombre",
  "fr": "Changer de nom",
  "de": "Namen ändern",
  "pt": "Mudar o nome",
  "it": "Cambia nome"
 },
 "renamedOk": {
  "ja": "名前を変更しました。",
  "en": "Name changed.",
  "ko": "이름을 변경했습니다.",
  "zh": "名称已修改。",
  "zht": "名稱已修改。",
  "es": "Nombre cambiado.",
  "fr": "Nom modifié.",
  "de": "Name geändert.",
  "pt": "Nome alterado.",
  "it": "Nome modificato."
 },
 "logoutBtn": {
  "ja": "ログアウト",
  "en": "Log out",
  "ko": "로그아웃",
  "zh": "退出登录",
  "zht": "登出",
  "es": "Cerrar sesión",
  "fr": "Se déconnecter",
  "de": "Abmelden",
  "pt": "Terminar sessão",
  "it": "Esci"
 },
 "codeTitle": {
  "ja": "引き継ぎコード",
  "en": "Transfer code",
  "ko": "인계 코드",
  "zh": "继承代码",
  "zht": "繼承代碼",
  "es": "Código de transferencia",
  "fr": "Code de transfert",
  "de": "Übertragungscode",
  "pt": "Código de transferência",
  "it": "Codice di trasferimento"
 },
 "codeNote2": {
  "ja": "別の端末の「アカウントでログイン」でこのコードを入れると、同じアカウントで使えます。",
  "en": "Enter this code under \"Log in with your account\" on another device to use the same account there.",
  "ko": "다른 기기의 \"계정으로 로그인\"에서 이 코드를 입력하면 같은 계정으로 사용할 수 있습니다.",
  "zh": "在其他设备的\"使用账户登录\"中输入此代码，即可使用同一账户。",
  "zht": "在其他裝置的「使用帳戶登入」中輸入此代碼，即可使用同一帳戶。",
  "es": "Introduce este código en \"Iniciar sesión con tu cuenta\" en otro dispositivo para usar la misma cuenta.",
  "fr": "Entrez ce code dans « Se connecter avec votre compte » sur un autre appareil pour utiliser le même compte.",
  "de": "Gib diesen Code auf einem anderen Gerät unter \"Mit deinem Konto anmelden\" ein, um dasselbe Konto zu nutzen.",
  "pt": "Introduza este código em \"Iniciar sessão com a sua conta\" noutro dispositivo para usar a mesma conta.",
  "it": "Inserisci questo codice in \"Accedi con il tuo account\" su un altro dispositivo per usare lo stesso account."
 },
 "recoverNote": {
  "ja": "この端末にコードが保存されていません。設定した今のコードを入力すると、この端末でも表示・変更できるようになります。",
  "en": "No code is saved on this device. Enter your current code to view and change it here too.",
  "ko": "이 기기에 코드가 저장되어 있지 않습니다. 현재 코드를 입력하면 이 기기에서도 표시하고 변경할 수 있습니다.",
  "zh": "本设备未保存代码。输入您当前的代码后，也可以在本设备上查看和修改。",
  "zht": "本裝置未保存代碼。輸入您目前的代碼後，也可以在本裝置上查看和修改。",
  "es": "No hay ningún código guardado en este dispositivo. Introduce tu código actual para verlo y cambiarlo también aquí.",
  "fr": "Aucun code n'est enregistré sur cet appareil. Entrez votre code actuel pour l'afficher et le modifier ici aussi.",
  "de": "Auf diesem Gerät ist kein Code gespeichert. Gib deinen aktuellen Code ein, um ihn auch hier anzuzeigen und zu ändern.",
  "pt": "Não há código guardado neste dispositivo. Introduza o seu código atual para o ver e alterar também aqui.",
  "it": "Nessun codice è salvato su questo dispositivo. Inserisci il tuo codice attuale per vederlo e modificarlo anche qui."
 },
 "recoverBtn": {
  "ja": "コードを確認",
  "en": "Check code",
  "ko": "코드 확인",
  "zh": "验证代码",
  "zht": "驗證代碼",
  "es": "Comprobar código",
  "fr": "Vérifier le code",
  "de": "Code prüfen",
  "pt": "Verificar código",
  "it": "Verifica codice"
 },
 "changeCodeBtn": {
  "ja": "コードを変更",
  "en": "Change code",
  "ko": "코드 변경",
  "zh": "修改代码",
  "zht": "修改代碼",
  "es": "Cambiar código",
  "fr": "Changer de code",
  "de": "Code ändern",
  "pt": "Mudar o código",
  "it": "Cambia codice"
 },
 "logoutAskStudio": {
  "ja": "ログアウトしますか？この端末に保存されているアカウントのデータ（FILMの記録・マイリストなど）は、この端末から消えます。最後に同期されたデータはサーバーに残っているので、同じ名前と引き継ぎコードでログインすれば元に戻せます。引き継ぎコードを控えていない場合は、先に「引き継ぎコードを表示」を押して控えてください。",
  "en": "Log out? Your account data saved on this device (FILM records, lists, and more) will be removed from this device. The last synced data stays on the server, so logging in again with the same name and transfer code brings it back. If you have not noted your transfer code, press \"Show transfer code\" first and write it down.",
  "ko": "로그아웃할까요? 이 기기에 저장된 계정 데이터(FILM 기록, 마이리스트 등)는 이 기기에서 삭제됩니다. 마지막으로 동기화된 데이터는 서버에 남아 있으므로, 같은 이름과 인계 코드로 다시 로그인하면 복원됩니다. 인계 코드를 적어두지 않았다면 먼저 \"인계 코드 표시\"를 눌러 적어두세요.",
  "zh": "要退出登录吗？保存在本设备上的账户数据（FILM 记录、我的列表等）将从本设备中删除。最后同步的数据仍保留在服务器上，使用相同的名称和继承代码重新登录即可恢复。如果尚未记录继承代码，请先点\"显示继承代码\"并记下来。",
  "zht": "要登出嗎？保存在本裝置上的帳戶資料（FILM 記錄、我的清單等）將從本裝置中刪除。最後同步的資料仍保留在伺服器上，使用相同的名稱和繼承代碼重新登入即可恢復。如果尚未記錄繼承代碼，請先點「顯示繼承代碼」並記下來。",
  "es": "¿Cerrar sesión? Tus datos de cuenta guardados en este dispositivo (registros de FILM, listas y más) se eliminarán de este dispositivo. Los últimos datos sincronizados permanecen en el servidor, así que al iniciar sesión de nuevo con el mismo nombre y código de transferencia volverán. Si no has anotado tu código de transferencia, pulsa primero \"Mostrar código de transferencia\" y anótalo.",
  "fr": "Se déconnecter ? Vos données de compte enregistrées sur cet appareil (fiches FILM, listes, etc.) seront supprimées de cet appareil. Les dernières données synchronisées restent sur le serveur : reconnectez-vous avec le même nom et le même code de transfert pour les retrouver. Si vous n'avez pas noté votre code de transfert, touchez d'abord « Afficher le code de transfert » et notez-le.",
  "de": "Abmelden? Deine auf diesem Gerät gespeicherten Kontodaten (FILM-Einträge, Listen und mehr) werden von diesem Gerät entfernt. Die zuletzt synchronisierten Daten bleiben auf dem Server, sodass du sie mit demselben Namen und Übertragungscode wiederherstellst. Wenn du deinen Übertragungscode nicht notiert hast, tippe zuerst auf „Übertragungscode anzeigen\" und schreibe ihn auf.",
  "pt": "Terminar sessão? Os seus dados de conta guardados neste dispositivo (registos do FILM, listas e mais) serão removidos deste dispositivo. Os últimos dados sincronizados permanecem no servidor, por isso, ao iniciar sessão novamente com o mesmo nome e código de transferência, eles voltam. Se ainda não anotou o seu código de transferência, toque primeiro em \"Mostrar código de transferência\" e anote-o.",
  "it": "Uscire? I dati del tuo account salvati su questo dispositivo (schede FILM, liste e altro) verranno rimossi da questo dispositivo. Gli ultimi dati sincronizzati restano sul server, quindi accedendo di nuovo con lo stesso nome e codice di trasferimento torneranno. Se non hai annotato il tuo codice di trasferimento, tocca prima \"Mostra codice di trasferimento\" e scrivilo."
 },
 "syncStateSynced": {
  "ja": "同期済み",
  "en": "Synced",
  "ko": "동기화됨",
  "zh": "已同步",
  "zht": "已同步",
  "es": "Sincronizado",
  "fr": "Synchronisé",
  "de": "Synchronisiert",
  "pt": "Sincronizado",
  "it": "Sincronizzato"
 },
 "syncStateSyncing": {
  "ja": "同期中…",
  "en": "Syncing…",
  "ko": "동기화 중…",
  "zh": "同步中…",
  "zht": "同步中…",
  "es": "Sincronizando…",
  "fr": "Synchronisation…",
  "de": "Synchronisieren…",
  "pt": "A sincronizar…",
  "it": "Sincronizzazione…"
 },
 "closeLabel": {
  "ja": "閉じる",
  "en": "Close",
  "ko": "닫기",
  "zh": "关闭",
  "zht": "關閉",
  "es": "Cerrar",
  "fr": "Fermer",
  "de": "Schließen",
  "pt": "Fechar",
  "it": "Chiudi"
 }
};
var LANGS=["ja","en","ko","zh","zht","es","fr","de","pt","it"];
var RANK_AT=[0,500,2000,5000,12000,30000];
var RANK_JA=["見習い","常連","中堅","達人","名人","伝説"];
var S2_VALUE_KEYS=["arcade-sudoku-sound-v1", "arcade-sudoku-diff-v1", "game-hairline-intensity", "arcade-flappy-best", "cubefall3d-highscore", "cubefall3d-settings", "game-retro-vpad", "game-retro-ds-layout", "arcade-reversi-diff-v1", "arcade-connect4-diff-v1", "arcade-memory-diff-v1", "arcade-mines-diff-v1", "arcade-g2048-diff-v1", "arcade-snake-diff-v1", "arcade-breakout-diff-v1", "arcade-flappy-diff-v1", "arcade-simon-diff-v1", "arcade-mole-diff-v1", "arcade-shooter-diff-v1", "arcade-cubefall-diff-v1", "arcade-gomoku-diff-v1", "arcade-fishing-diff-v1", "arcade-shop-presets-v1", "arcade-fishing-dex-v1", "arcade-pcbfarm-diff-v1", "arcade-pcbfarm-dex-v1", "arcade-expansion-v1", "arcade-memories-v1", "arcade-quiz-paid-v1", "arcade-sudoku-best-v1", "chess-public-quiz-progress-v1", "arcade-ghost-v1", "arcade-soundpack-v1", "arcade-lobby-favs-v1", "arcade-shop-new-v1", "arcade-settings-v1", "arcade-wave5-v1", "arcade-stocks-v1", "arcade-stocks-real-v1", "arcade-hitokaki-v1", "arcade-hitokaki-diff-v1", "arcade-hitokaki-sound-v1", "arcade-arrowpuzzle-v1", "arcade-arrowpuzzle-diff-v1", "arcade-arrowpuzzle-sound-v1", "arcade-tictactoe-v1", "arcade-tictactoe-diff-v1", "arcade-tictactoe-variant-v1", "arcade-tictactoe-sound-v1", "arcade-tictactoe-edu-v1", "arcade-smashdown-v1", "arcade-smashdown-diff-v1", "arcade-smashdown-sound-v1", "arcade-smashdown-guide-v1", "arcade-tunnelrush-v1", "arcade-tunnelrush-diff-v1", "arcade-tunnelrush-sound-v1", "arcade-tunnelrush-guide-v1", "arcade-rusharmy-v1", "arcade-rusharmy-diff-v1", "arcade-rusharmy-sound-v1", "arcade-rusharmy-guide-v1", "arcade-holes-v1", "arcade-holes-diff-v1", "arcade-holes-sound-v1", "arcade-holes-guide-v1", "arcade-patapin-v1", "arcade-patapin-diff-v1", "arcade-patapin-sound-v1", "arcade-patapin-guide-v1", "arcade-unlocks-celebrated-v1", "arcade-fishing-catchlog-v1", "arcade-fishing-mile-v1", "arcade-fishing-nightdex-v1", "arcade-chaos-records-v1", "arcade-chaos-clv-v1"];
var NG=["ばかやろう","死ね","しね","くそやろう","ちんこ","まんこ","おっぱい","セックス","うんこ野郎","fuck","shit","bitch","nigger","nigga","porn","sex","dick","pussy","whore","slut"];
function lang(){ try{ var v=localStorage.getItem("studio-lang"); if(v&&LANGS.indexOf(v)>=0) return v; }catch(e){} return "ja"; }
function t(k){ var e=T[k]; return e ? (e[lang()]||e.en||e.ja||k) : k; }
function el(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function rankJa(points){ var p=(typeof points==="number"&&isFinite(points)&&points>0)?Math.floor(points):0, out=RANK_JA[0]; for(var i=0;i<RANK_AT.length;i++){ if(p>=RANK_AT[i]) out=RANK_JA[i]; } return out; }
function sha256HexSync(ascii){function rr(v,a2){return v>>>a2|v<<32-a2}for(var K=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298],H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],bytes=[],ci=0;ci<ascii.length;ci++){var cc=ascii.charCodeAt(ci);if(cc>127)return"";bytes.push(cc)}var bitLen=bytes.length*8;for(bytes.push(128);bytes.length%64!==56;)bytes.push(0);bytes.push(0,0,0,0,bitLen>>>24&255,bitLen>>>16&255,bitLen>>>8&255,bitLen&255);for(var w=new Array(64),block=0;block<bytes.length;block+=64){var i,t2;for(i=0;i<16;i++)w[i]=bytes[block+i*4]<<24|bytes[block+i*4+1]<<16|bytes[block+i*4+2]<<8|bytes[block+i*4+3];for(t2=16;t2<64;t2++){var s0=rr(w[t2-15],7)^rr(w[t2-15],18)^w[t2-15]>>>3,s1=rr(w[t2-2],17)^rr(w[t2-2],19)^w[t2-2]>>>10;w[t2]=w[t2-16]+s0+w[t2-7]+s1|0}var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];for(t2=0;t2<64;t2++){var S1=rr(e,6)^rr(e,11)^rr(e,25),ch=e&f^~e&g,temp1=h+S1+ch+K[t2]+w[t2]|0,S0=rr(a,2)^rr(a,13)^rr(a,22),maj=a&b^a&c^b&c,temp2=S0+maj|0;h=g,g=f,f=e,e=d+temp1|0,d=c,c=b,b=a,a=temp1+temp2|0}H[0]=H[0]+a|0,H[1]=H[1]+b|0,H[2]=H[2]+c|0,H[3]=H[3]+d|0,H[4]=H[4]+e|0,H[5]=H[5]+f|0,H[6]=H[6]+g|0,H[7]=H[7]+h|0}return H.map(function(x){return("0000000"+(x>>>0).toString(16)).slice(-8)}).join("")}
function syncKeyFor(salt,code){ var c=normCode(code); if(!c) return ""; try{ return sha256HexSync(salt+c); }catch(e){ return ""; } }
function cleanName(raw){ return String(raw==null?"":raw).replace(/[\u0000-\u001f\u007f]/g,"").replace(/[<>]/g,"").replace(/\s+/g," ").replace(/^\s+|\s+$/g,""); }
function validateName(raw){ var n=cleanName(raw); if(!n) return {err:t("nameEmpty")}; if(n.length>20) return {err:t("nameLong")}; var low=n.toLowerCase(); for(var i=0;i<NG.length;i++) if(low.indexOf(NG[i])>=0) return {err:t("nameNg")}; return {name:n}; }
function normCode(raw){ return String(raw==null?"":raw).replace(/\s+/g,"").toUpperCase(); }
function validateCode(raw,minLen){ var c=normCode(raw), min=(typeof minLen==="number"?minLen:4);
  if(!c) return {err:t("codeEmpty")};
  if(c.length<min) return {err:t(min>=8?"codeShort8":"codeShort")};
  if(c.length>20) return {err:t("codeLong")};
  if(!/^[A-Z0-9_-]+$/.test(c)) return {err:t("codeChars")};
  return {code:c}; }
var CODE_ALPHABET="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function genCode(){ var out=""; try{ if(!window.crypto||typeof window.crypto.getRandomValues!=="function") return ""; var buf=new Uint8Array(10); window.crypto.getRandomValues(buf); for(var i=0;i<10;i++) out+=CODE_ALPHABET[buf[i]%CODE_ALPHABET.length]; }catch(e){ return ""; } return out; }
function genId(){ var hex=""; try{ if(window.crypto&&typeof window.crypto.getRandomValues==="function"){ var buf=new Uint8Array(16); window.crypto.getRandomValues(buf); for(var i=0;i<buf.length;i++) hex+=("0"+buf[i].toString(16)).slice(-2); } }catch(e){ hex=""; } if(!hex||/^0+$/.test(hex)){ hex=""; for(var j=0;j<32;j++) hex+=Math.floor(Math.random()*16).toString(16); } return hex; }
function idRaw(){ try{ var s=JSON.parse(localStorage.getItem(IDKEY)||"null"); return (s&&typeof s==="object")?s:null; }catch(e){ return null; } }
function idState(){ var s=idRaw()||{}; return { id:(typeof s.id==="string"&&/^[0-9a-f]{16,64}$/.test(s.id))?s.id:"", name:typeof s.name==="string"?s.name:"", joined:!!s.joined, code:typeof s.code==="string"?s.code:"", lastSync:typeof s.lastSync==="number"?s.lastSync:0 }; }
function idSave(patch){ var s=idRaw()||{}; for(var k in patch) s[k]=patch[k]; try{ localStorage.setItem(IDKEY, JSON.stringify(s)); }catch(e){} }
var st=idState();
function refreshSt(){ st=idState(); }
function fetchJson(url){ return fetch(url).then(function(r){ if(!r.ok) throw new Error("http "+r.status); return r.json(); }); }
function getPlayer(id){ return fetchJson(DB+"/players/"+encodeURIComponent(id)+".json"); }
function putPlayer(id,rec){ return fetch(DB+"/players/"+encodeURIComponent(id)+".json",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(rec)}).then(function(r){ return !!r.ok; }).catch(function(){ return false; }); }
function getNode(key){ if(!key) return Promise.resolve(null); return fetchJson(DB+"/sync/"+encodeURIComponent(key)+".json").then(function(p){ return (p&&typeof p==="object")?p:null; }).catch(function(){ return null; }); }
function putNode(key,payload){ if(!key) return Promise.resolve(false); return fetch(DB+"/sync/"+encodeURIComponent(key)+".json",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}).then(function(r){ return !!r.ok; }).catch(function(){ return false; }); }
function deleteNode(key){ if(!key) return Promise.resolve(false); return fetch(DB+"/sync/"+encodeURIComponent(key)+".json",{method:"DELETE"}).then(function(r){ return !!r.ok; }).catch(function(){ return false; }); }
function sKey(code){ return syncKeyFor(SSALT,code); }
function aKey(code){ return syncKeyFor(ASALT,code); }
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
function parseJ(s,d){ try{ var v=JSON.parse(s||"null"); return (v===null||v===undefined)?d:v; }catch(e){ return d; } }
function sigOf(v){ if(v===null||v===undefined) return ""; var s; try{ s=JSON.stringify(v); }catch(e){ s=String(v); } var h=0; for(var i=0;i<s.length;i++){ h=((h<<5)-h+s.charCodeAt(i))|0; } return s.length+":"+h; }
function shallowCopy(o){ var n={}; for(var k in o) n[k]=o[k]; return n; }
var SECTIONS={
  lang:{ collect:function(){ var v=lsGet("studio-lang"); return (typeof v==="string"&&v)?v:null; },
         apply:function(v){ if(typeof v==="string"&&v) lsSet("studio-lang",v); } },
  bgm:{ collect:function(){ var v=parseJ(lsGet("studio-bgm-v1"),null); return (v&&typeof v==="object")?v:null; },
        apply:function(v){ if(v&&typeof v==="object") lsSet("studio-bgm-v1",JSON.stringify(v)); } },
  film:{ collect:function(){ var v=parseJ(lsGet("cinema-records-v1"),null); return (v&&typeof v==="object"&&!Array.isArray(v))?v:null; },
         apply:function(v){ if(v&&typeof v==="object") lsSet("cinema-records-v1",JSON.stringify(v)); } },
  hands:{ collect:function(){ var v=parseJ(lsGet("hands-mylist-v1"),null); return Array.isArray(v)?v:null; },
          apply:function(v){ if(Array.isArray(v)) lsSet("hands-mylist-v1",JSON.stringify(v)); } },
  opens:{ collect:function(){ var v=parseJ(lsGet("arcade-lib-opens-v1"),null); return (v&&typeof v==="object"&&!Array.isArray(v))?v:null; },
          apply:function(v){ if(v&&typeof v==="object") lsSet("arcade-lib-opens-v1",JSON.stringify(v)); } },
  quiz:{ collect:function(){ var out=null; try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf("bf-quiz-")===0){ var v=parseJ(localStorage.getItem(k),null); if(v&&typeof v==="object"){ (out=out||{})[k.slice(8)]=v; } } } }catch(e){} return out; },
         apply:function(v){ if(v&&typeof v==="object"){ for(var k in v){ if(v[k]&&typeof v[k]==="object") lsSet("bf-quiz-"+k,JSON.stringify(v[k])); } } } },
  shell:{ collect:function(){ var v=lsGet("brain-shell-mode"); return (typeof v==="string"&&v)?v:null; },
          apply:function(v){ if(typeof v==="string"&&v) lsSet("brain-shell-mode",v); } }
};
var SEC_NAMES=["lang","bgm","film","hands","opens","quiz","shell"];
var meta=(function(){ var m=parseJ(lsGet(METAKEY),null); if(!m||typeof m!=="object") m={}; m.at=(m.at&&typeof m.at==="object")?m.at:{}; m.sig=(m.sig&&typeof m.sig==="object")?m.sig:{}; m.filmBase=(typeof m.filmBase==="number")?m.filmBase:0; return m; })();
function metaSave(){ lsSet(METAKEY,JSON.stringify(meta)); }
function collectLocal(){ var out={}; SEC_NAMES.forEach(function(name){ var v=SECTIONS[name].collect(); if(v!==null&&v!==undefined) out[name]={v:v,at:meta.at[name]||0}; }); return out; }
function scoreRec(r){ if(!r||typeof r!=="object") return 0; var s=0; if(r.status) s+=2; if(r.stars) s+=1; if(r.memo) s+=Math.min(3,String(r.memo).length); return s; }
function mergeSections(local,remote){
  var out={}, changed=[];
  SEC_NAMES.forEach(function(name){
    var L=local[name], R=remote[name];
    if(!L&&!R) return;
    if(!R){ out[name]=L; return; }
    if(!L){ out[name]=R; changed.push(name); return; }
    if(name==="film"){
      var lv=L.v, rv=R.v, mv={}, ids={}, id;
      for(id in lv) ids[id]=1; for(id in rv) ids[id]=1;
      var anyDiff=false;
      for(id in ids){
        var l=lv[id], r=rv[id];
        if(l&&!r){ mv[id]=l; continue; }
        if(r&&!l){ mv[id]=r; anyDiff=true; continue; }
        var la=(l&&typeof l.at==="number")?l.at:(meta.filmBase||L.at||0);
        var ra=(r&&typeof r.at==="number")?r.at:(R.at||0);
        var win;
        if(ra>la) win=r; else if(la>ra) win=l;
        else { win=(scoreRec(r)>scoreRec(l))?r:l; }
        if(win===r&&JSON.stringify(r)!==JSON.stringify(l)) anyDiff=true;
        if(win&&typeof win==="object"){ var w=shallowCopy(win); w.at=Math.max(la,ra); mv[id]=w; } else mv[id]=win;
      }
      out[name]={v:mv,at:Math.max(L.at||0,R.at||0)};
      if(anyDiff) changed.push(name);
      return;
    }
    if(name==="hands"){
      var seen={}, mv2=[], i, x, k;
      for(i=0;i<L.v.length;i++){ k=JSON.stringify(L.v[i]); if(!seen[k]){ seen[k]=1; mv2.push(L.v[i]); } }
      var added=false;
      for(i=0;i<R.v.length;i++){ x=R.v[i]; k=JSON.stringify(x); if(!seen[k]){ seen[k]=1; mv2.push(x); added=true; } }
      out[name]={v:mv2,at:Math.max(L.at||0,R.at||0)};
      if(added) changed.push(name);
      return;
    }
    if(name==="opens"){
      var mv3={}, kk, diff=false;
      for(kk in L.v) mv3[kk]=L.v[kk];
      for(kk in R.v){ if(!(kk in mv3)||(typeof R.v[kk]==="number"&&R.v[kk]>mv3[kk])){ if(mv3[kk]!==R.v[kk]) diff=true; mv3[kk]=R.v[kk]; } }
      out[name]={v:mv3,at:Math.max(L.at||0,R.at||0)};
      if(diff) changed.push(name);
      return;
    }
    if(name==="quiz"){
      var mv4={}, topic, diff2=false;
      for(topic in L.v) mv4[topic]=L.v[topic];
      for(topic in R.v){
        var lq=mv4[topic], rq=R.v[topic];
        if(!lq){ mv4[topic]=rq; diff2=true; continue; }
        var ln=(lq&&typeof lq.n==="number")?lq.n:0, rn=(rq&&typeof rq.n==="number")?rq.n:0;
        var lo=(lq&&typeof lq.ok==="number")?lq.ok:0, ro=(rq&&typeof rq.ok==="number")?rq.ok:0;
        if(rn>ln||(rn===ln&&ro>lo)){ mv4[topic]=rq; diff2=true; }
      }
      out[name]={v:mv4,at:Math.max(L.at||0,R.at||0)};
      if(diff2) changed.push(name);
      return;
    }
    if((R.at||0)>(L.at||0)){ out[name]=R; if(sigOf(R.v)!==sigOf(L.v)) changed.push(name); }
    else out[name]=L;
  });
  return {sections:out,changed:changed};
}
function applySections(secs){
  SEC_NAMES.forEach(function(name){ if(secs[name]){ SECTIONS[name].apply(secs[name].v); meta.at[name]=secs[name].at; meta.sig[name]=sigOf(secs[name].v); } });
  metaSave();
}
function buildPayload(ts){
  var secs={};
  SEC_NAMES.forEach(function(name){
    var v=SECTIONS[name].collect();
    if(v===null||v===undefined) return;
    if(name==="film"){
      if(!meta.filmBase){ meta.filmBase=ts; metaSave(); }
      var nv={}, id;
      for(id in v){ var r=v[id]; if(r&&typeof r==="object"){ var c=shallowCopy(r); if(typeof c.at!=="number") c.at=meta.filmBase; nv[id]=c; } else nv[id]=r; }
      v=nv;
    }
    secs[name]={v:v,at:meta.at[name]||ts};
  });
  return { id:st.id, balance:0, owned:{}, equipped:{}, lastBonus:"", updatedAt:ts, sync2:{ sv:1, sections:secs } };
}
function payloadSections(p){
  if(!p||typeof p!=="object"||!p.sync2||typeof p.sync2!=="object") return {};
  var s=p.sync2.sections; if(!s||typeof s!=="object") return {};
  var out={};
  SEC_NAMES.forEach(function(name){ var e=s[name]; if(e&&typeof e==="object"&&"v" in e) out[name]={v:e.v,at:(typeof e.at==="number"?e.at:0)}; });
  return out;
}
function sectionsSig(secs){ var parts=[]; SEC_NAMES.forEach(function(n){ if(secs[n]) parts.push(n+"="+(secs[n].at||0)+":"+sigOf(secs[n].v)); }); return parts.join("|"); }
function observeLocal(){
  var now=Date.now(), changed=false;
  SEC_NAMES.forEach(function(name){
    var v=SECTIONS[name].collect();
    var s=sigOf((v===undefined)?null:v);
    if(meta.sig[name]===undefined){ meta.sig[name]=s; if(!meta.at[name]) meta.at[name]=now; changed=true; }
    else if(meta.sig[name]!==s){ meta.sig[name]=s; meta.at[name]=now; changed=true; }
  });
  if(changed) metaSave();
  return changed;
}
var engine={ pushing:false, pushTimer:null, lastPullAt:0, blocked:false };
function setSyncState(mode){
  var n=el("sacSyncState"); if(!n) return;
  if(mode==="busy") n.textContent=t("syncStateSyncing");
  else if(mode==="ok") n.textContent=t("syncStateSynced");
  else n.textContent="";
}
function pushNow(){
  refreshSt();
  if(!st.joined||!st.id||!st.code||engine.blocked||engine.pushing) return Promise.resolve(false);
  engine.pushing=true; setSyncState("busy");
  var ts=Date.now();
  var payload=buildPayload(ts);
  return sKey(st.code) ? putNode(sKey(st.code),payload).then(function(ok){
    engine.pushing=false;
    if(ok){ idSave({lastSync:ts}); refreshSt(); setSyncState("ok"); } else setSyncState("");
    return ok;
  }) : Promise.resolve(false);
}
function schedulePush(delay){
  if(engine.pushTimer) return;
  engine.pushTimer=setTimeout(function(){ engine.pushTimer=null; pushNow(); }, (typeof delay==="number")?delay:2500);
}
function pullAndMerge(fromLogin){
  refreshSt();
  if(!st.joined||!st.id||!st.code) return Promise.resolve({changed:[]});
  var key=sKey(st.code); if(!key) return Promise.resolve({changed:[]});
  return getNode(key).then(function(p){
    if(p&&typeof p.id==="string"&&p.id&&p.id!==st.id){ engine.blocked=true; return {changed:[]}; }
    engine.blocked=false;
    var remote=payloadSections(p);
    var local=collectLocal();
    var m=mergeSections(local,remote);
    applySections(m.sections);
    idSave({lastSync:Date.now()}); refreshSt();
    if(sectionsSig(m.sections)!==sectionsSig(remote)) schedulePush(300);
    return {changed:m.changed};
  }).catch(function(){ return {changed:[]}; });
}
function maybeReload(changed){
  if(!changed||!changed.length) return;
  var p=location.pathname, need=false;
  var has=function(n){ return changed.indexOf(n)>=0; };
  if(has("lang")||has("bgm")) need=true;
  if(p.indexOf("/film/")>=0&&has("film")) need=true;
  if(p.indexOf("/signs/")>=0&&has("hands")) need=true;
  if(p.indexOf("/brain/")>=0&&(has("quiz")||has("opens")||has("shell"))) need=true;
  if(need) setTimeout(function(){ try{ location.reload(); }catch(e){} },900);
}
function codeTakenCheck(code,myId){
  return getNode(sKey(code)).then(function(sp){
    if(sp&&sp.id&&sp.id!==myId) return true;
    return getNode(aKey(code)).then(function(ap){ return !!(ap&&ap.id&&ap.id!==myId); });
  });
}
var joinBusy=false;
function doJoin(){
  if(joinBusy) return;
  var msg=el("sacJoinMsg");
  var nv=validateName(el("sacNameInput").value); if(nv.err){ setMsg(msg,nv.err); return; }
  var cv=validateCode(el("sacCodeInput").value,8); if(cv.err){ setMsg(msg,cv.err); return; }
  if(typeof fetch!=="function"){ setMsg(msg,t("netErr")); return; }
  refreshSt(); if(!st.id) idSave({id:genId()}); refreshSt();
  var myId=st.id;
  joinBusy=true; setMsg(msg,t("checking"));
  codeTakenCheck(cv.code,myId).then(function(taken){
    if(taken){ joinBusy=false; setMsg(msg,t("codeTaken")); return; }
    getPlayer(myId).then(function(pub){
      var ts=Date.now();
      var pts=(pub&&typeof pub.points==="number")?pub.points:0;
      var rec={ name:nv.name, points:pts, rank:rankJa(pts), updatedAt:ts };
      putPlayer(myId,rec).then(function(){
        idSave({name:nv.name,code:cv.code,joined:true});
        refreshSt();
        if(!meta.filmBase){ meta.filmBase=ts; metaSave(); }
        observeLocal();
        pushNow().then(function(){ joinBusy=false; setMsg(msg,""); renderAcct(); });
      });
    }).catch(function(){ joinBusy=false; setMsg(msg,t("netErr")); });
  }).catch(function(){ joinBusy=false; setMsg(msg,t("netErr")); });
}
var loginBusy=false;
function doLogin(){
  if(loginBusy) return;
  var msg=el("sacLoginMsg");
  var nv=validateName(el("sacLoginNameInput").value); if(nv.err){ setMsg(msg,nv.err); return; }
  var cv=validateCode(el("sacLoginInput").value); if(cv.err){ setMsg(msg,cv.err); return; }
  if(typeof fetch!=="function"){ setMsg(msg,t("netErr")); return; }
  loginBusy=true; setMsg(msg,t("checking"));
  var tryOwner=function(ownerId){
    if(!ownerId){ loginBusy=false; setMsg(msg,t("loginBad")); return; }
    getPlayer(ownerId).then(function(pub){
      loginBusy=false;
      if(!pub||typeof pub!=="object"){ setMsg(msg,t("loginBad")); return; }
      if(cleanName(pub.name)!==nv.name){ setMsg(msg,t("loginNameMismatch")); return; }
      idSave({id:ownerId,name:pub.name,code:cv.code,joined:true});
      refreshSt();
      el("sacLoginInput").value=""; el("sacLoginNameInput").value="";
      renderAcct();
      setMsg(el("sacManageMsg"),t("loginOk").replace("{name}",st.name),true);
      pullAndMerge(true).then(function(res){ maybeReload(res.changed); pushNow(); });
    }).catch(function(){ loginBusy=false; setMsg(msg,t("netErr")); });
  };
  getNode(sKey(cv.code)).then(function(sp){
    if(sp&&typeof sp.id==="string"&&sp.id){ tryOwner(sp.id); return; }
    getNode(aKey(cv.code)).then(function(ap){
      if(ap&&typeof ap.id==="string"&&ap.id){ tryOwner(ap.id); return; }
      loginBusy=false; setMsg(msg,t("loginBad"));
    }).catch(function(){ loginBusy=false; setMsg(msg,t("netErr")); });
  }).catch(function(){ loginBusy=false; setMsg(msg,t("netErr")); });
}
function doRename(){
  var msg=el("sacManageMsg");
  var nv=validateName(el("sacRenameInput").value); if(nv.err){ setMsg(msg,nv.err); return; }
  idSave({name:nv.name}); refreshSt();
  getPlayer(st.id).then(function(pub){
    var pts=(pub&&typeof pub.points==="number")?pub.points:0;
    putPlayer(st.id,{ name:nv.name, points:pts, rank:rankJa(pts), updatedAt:Date.now() });
  }).catch(function(){});
  pushNow();
  setMsg(msg,t("renamedOk"),true); renderAcct();
}
var codeRevealed=false, copyMsgUntil=0;
var codeBusy=false;
function doChangeCode(){
  if(codeBusy) return;
  var msg=el("sacManageMsg");
  var cv=validateCode(el("sacCodeNewInput").value,8); if(cv.err){ setMsg(msg,cv.err); return; }
  refreshSt();
  if(st.code&&cv.code===st.code){ setMsg(msg,t("codeSame")); return; }
  if(typeof fetch!=="function"){ setMsg(msg,t("netErr")); return; }
  var oldCode=st.code, myId=st.id;
  codeBusy=true; setMsg(msg,t("checking"));
  codeTakenCheck(cv.code,myId).then(function(taken){
    if(taken){ codeBusy=false; setMsg(msg,t("codeTaken")); return; }
    var ts=Date.now();
    var payload=buildPayload(ts);
    putNode(sKey(cv.code),payload).then(function(ok){
      if(!ok){ codeBusy=false; setMsg(msg,t("netErr")); return; }
      var finish=function(cleanupOk){
        codeBusy=false;
        idSave({code:cv.code}); refreshSt();
        el("sacCodeNewInput").value=""; codeRevealed=false;
        renderAcct();
        setMsg(el("sacManageMsg"),t(cleanupOk?"codeChanged":"codeDelFail"),cleanupOk);
      };
      if(oldCode&&oldCode!==cv.code) deleteNode(sKey(oldCode)).then(function(dok){ finish(dok); });
      else finish(true);
    });
  }).catch(function(){ codeBusy=false; setMsg(msg,t("netErr")); });
}
var recoverBusy=false;
function doRecover(){
  if(recoverBusy) return;
  var msg=el("sacManageMsg");
  var cv=validateCode(el("sacCodeRecoverInput").value); if(cv.err){ setMsg(msg,cv.err); return; }
  if(typeof fetch!=="function"){ setMsg(msg,t("netErr")); return; }
  recoverBusy=true; setMsg(msg,t("checking"));
  refreshSt();
  var adopt=function(){ recoverBusy=false; idSave({code:cv.code}); refreshSt(); el("sacCodeRecoverInput").value=""; codeRevealed=false; renderAcct(); setMsg(el("sacManageMsg"),t("recoverOk"),true); pullAndMerge(true); };
  getNode(sKey(cv.code)).then(function(sp){
    if(sp&&sp.id===st.id){ adopt(); return; }
    getNode(aKey(cv.code)).then(function(ap){
      if(ap&&ap.id===st.id){ adopt(); return; }
      recoverBusy=false; setMsg(msg,t("recoverBad"));
    }).catch(function(){ recoverBusy=false; setMsg(msg,t("netErr")); });
  }).catch(function(){ recoverBusy=false; setMsg(msg,t("netErr")); });
}
var logoutBusy=false;
function doLogout(){
  if(logoutBusy) return;
  logoutBusy=true;
  refreshSt();
  var finish=function(){ clearLocalAccountData(); try{ location.reload(); }catch(e){} };
  if(st.code&&st.id&&typeof fetch==="function"){
    var timeout=new Promise(function(res){ setTimeout(res,2500); });
    Promise.race([pushNow(),timeout]).then(finish,finish);
  } else finish();
}
function clearLocalAccountData(){
  var keys=[IDKEY,METAKEY,"cinema-records-v1","hands-mylist-v1","arcade-lib-opens-v1","brain-shell-mode","studio-bgm-v1",
    "arcade-sync-meta-v1","arcade-points-v1","arcade-play-counts","arcade-lang","arcade-last-played","arcade-langquiz-prefs","arcade-langquiz-best","arcade-gquiz-progress-v1","arcade-lobby-layout-v1"];
  for(var i=0;i<S2_VALUE_KEYS.length;i++) keys.push(S2_VALUE_KEYS[i]);
  try{
    var all=[];
    for(var j=0;j<localStorage.length;j++){ var k=localStorage.key(j); if(k) all.push(k); }
    all.forEach(function(k){ if(k.indexOf("bf-quiz-")===0||/^arcade-.+-run-v1$/.test(k)||/^rubik-best-/.test(k)) keys.push(k); });
  }catch(e){}
  keys.forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
  try{ sessionStorage.removeItem("arcade-open-view"); }catch(e){}
}
function setMsg(node,text,ok){
  if(!node) return;
  node.textContent=text||"";
  node.className="sac-msg"+(ok?" ok":"");
}
function fallbackCopy(text){ try{ var ta=document.createElement("textarea"); ta.value=text; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); }catch(e){} }
function doCopyCode(){
  refreshSt(); if(!st.code) return;
  var done=function(){ copyMsgUntil=Date.now()+1600; renderAcct(); };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(st.code).then(done).catch(function(){ fallbackCopy(st.code); done(); });
  else { fallbackCopy(st.code); done(); }
}
function placeBtn(){
  var btn=el("studio-acct-btn"), panel=el("studio-acct-panel");
  if(!btn||!panel) return;
  var cfg=window.__STUDIO_ACCT_CFG__||{};
  var anchor=cfg.anchor||"cluster";
  if(window.innerWidth<560&&cfg.anchorMobile) anchor=cfg.anchorMobile;
  var top=10, left=10, right=null;
  if(anchor==="row2"){ top=58; }
  else if(anchor==="disc"){ right=70; left=null; }
  else if(anchor==="disc2"){ right=70; left=null; top=106; }
  else {
    var cand=[el("studio-lang-btn"),el("studio-back-btn")], maxR=0;
    for(var i=0;i<cand.length;i++){ var c=cand[i]; if(c){ var r=c.getBoundingClientRect(); if(r.width&&r.right>maxR) maxR=r.right; } }
    left=maxR?Math.round(maxR+8):10;
  }
  btn.style.top="calc(env(safe-area-inset-top, 0px) + "+top+"px)";
  if(left!==null){ btn.style.left="calc(env(safe-area-inset-left, 0px) + "+left+"px)"; btn.style.right="auto"; }
  else { btn.style.right="calc(env(safe-area-inset-right, 0px) + "+right+"px)"; btn.style.left="auto"; }
  panel.style.top="calc(env(safe-area-inset-top, 0px) + "+(top+48)+"px)";
  if(left!==null){ var vw=window.innerWidth||390; var pw2=Math.min(348,Math.max(200,vw-20)); var pl=Math.max(10,Math.min(left,vw-pw2-10)); panel.style.left="calc(env(safe-area-inset-left, 0px) + "+pl+"px)"; panel.style.right="auto"; }
  else { panel.style.right="calc(env(safe-area-inset-right, 0px) + 12px)"; panel.style.left="auto"; }
}
function renderAcct(){
  refreshSt();
  var guest=el("sacGuest"), manage=el("sacManage"), state=el("sacState"), dot=el("sacDot");
  if(!guest||!manage) return;
  if(st.joined){
    guest.hidden=true; manage.hidden=false;
    if(state) state.textContent=t("acctLoggedIn").replace("{name}",st.name);
    if(dot) dot.hidden=false;
    var rn=el("sacRenameInput"); if(rn&&document.activeElement!==rn) rn.value=st.name;
    var lt=el("sacLeaveText"); if(lt) lt.textContent=st.code?t("logoutAsk"):t("logoutNoCode");
    var rb=el("sacRecoverBox"); if(rb) rb.hidden=!!st.code;
    var ct=el("sacCodeText");
    if(ct) ct.textContent = (Date.now()<copyMsgUntil) ? t("copied") : (st.code ? (codeRevealed?st.code:"••••••••") : t("noCode"));
    var rv=el("sacCodeReveal"); if(rv) rv.textContent=t(codeRevealed?"hideCode":"showCode");
    var cp=el("sacCodeCopy"); if(cp) cp.hidden=!st.code;
    var lb=el("sacLogoutCodeBtn"); if(lb) lb.hidden=!st.code;
  } else {
    guest.hidden=false; manage.hidden=true;
    if(state) state.textContent=t("notLoggedIn");
    if(dot) dot.hidden=true;
  }
}
function applyLang(){
  var nodes=document.querySelectorAll("[data-sac-t]");
  for(var i=0;i<nodes.length;i++){ var k=nodes[i].getAttribute("data-sac-t"); if(k&&T[k]) nodes[i].textContent=t(k); }
  var phs=document.querySelectorAll("[data-sac-ph]");
  for(var j=0;j<phs.length;j++){ var pk=phs[j].getAttribute("data-sac-ph"); if(pk&&T[pk]) phs[j].setAttribute("placeholder",t(pk)); }
  var b=el("studio-acct-btn"); if(b) b.setAttribute("aria-label",t("acct"));
  var c=el("sacClose"); if(c) c.setAttribute("aria-label",t("closeLabel"));
  renderAcct();
  placeBtn();
}
function setPanel(open){
  var panel=el("studio-acct-panel"), btn=el("studio-acct-btn");
  if(!panel||!btn) return;
  panel.hidden=!open;
  btn.setAttribute("aria-expanded",open?"true":"false");
  if(open){ renderAcct(); placeBtn(); }
}
function init(){
  var btn=el("studio-acct-btn"), panel=el("studio-acct-panel");
  if(!btn||!panel) return;
  btn.addEventListener("click",function(ev){ ev.stopPropagation(); setPanel(panel.hidden); });
  el("sacClose").addEventListener("click",function(){ setPanel(false); });
  var downIn=false;
  document.addEventListener("pointerdown",function(ev){ downIn=panel.contains(ev.target)||btn.contains(ev.target); },true);
  document.addEventListener("click",function(ev){ if(!panel.hidden&&!downIn&&!panel.contains(ev.target)&&ev.target!==btn&&!btn.contains(ev.target)) setPanel(false); downIn=false; });
  document.addEventListener("keydown",function(ev){ if(ev.key==="Escape"&&!panel.hidden) setPanel(false); });
  el("sacJoinBtn").addEventListener("click",doJoin);
  el("sacCodeDice").addEventListener("click",function(){ var c=genCode(); if(c) el("sacCodeInput").value=c; });
  el("sacLoginBtn").addEventListener("click",doLogin);
  el("sacRenameBtn").addEventListener("click",doRename);
  el("sacLeaveBtn").addEventListener("click",function(){ var b=el("sacLeaveBox"); if(b) b.hidden=!b.hidden; });
  el("sacLeaveNo").addEventListener("click",function(){ el("sacLeaveBox").hidden=true; });
  el("sacLogoutCodeBtn").addEventListener("click",function(){ codeRevealed=true; renderAcct(); var rb=el("sacCodeText"); if(rb) rb.scrollIntoView({block:"nearest"}); });
  el("sacLeaveYes").addEventListener("click",doLogout);
  el("sacCodeReveal").addEventListener("click",function(){ codeRevealed=!codeRevealed; renderAcct(); });
  el("sacCodeCopy").addEventListener("click",doCopyCode);
  el("sacCodeRecoverBtn").addEventListener("click",doRecover);
  el("sacCodeNewDice").addEventListener("click",function(){ var c=genCode(); if(c) el("sacCodeNewInput").value=c; });
  el("sacCodeChangeBtn").addEventListener("click",doChangeCode);
  ["sacNameInput","sacCodeInput"].forEach(function(id){ el(id).addEventListener("keydown",function(ev){ if(ev.key==="Enter") doJoin(); }); });
  ["sacLoginNameInput","sacLoginInput"].forEach(function(id){ el(id).addEventListener("keydown",function(ev){ if(ev.key==="Enter") doLogin(); }); });
  applyLang();
  var lastLang=lang();
  setInterval(function(){ var L=lang(); if(L!==lastLang){ lastLang=L; applyLang(); } },1500);
  var resizeT=null;
  window.addEventListener("resize",function(){ if(resizeT) clearTimeout(resizeT); resizeT=setTimeout(placeBtn,120); });
  try{
    var lb2=el("studio-lang-btn");
    if(lb2&&window.MutationObserver){ var pbPend=false; var mo=new MutationObserver(function(){ if(pbPend) return; pbPend=true; requestAnimationFrame(function(){ pbPend=false; placeBtn(); }); }); mo.observe(lb2,{childList:true,subtree:true,characterData:true,attributes:true}); }
  }catch(e){}
  observeLocal();
  refreshSt();
  if(st.joined&&typeof fetch==="function"){
    engine.lastPullAt=Date.now();
    pullAndMerge(false).then(function(res){ maybeReload(res.changed); });
  }
  setInterval(function(){
    refreshSt();
    if(!st.joined) return;
    if(observeLocal()) schedulePush(1500);
  },4000);
  window.addEventListener("storage",function(ev){
    if(!ev.key||SEC_NAMES.indexOf(ev.key)>=0||ev.key==="cinema-records-v1"||ev.key==="hands-mylist-v1"||ev.key==="arcade-lib-opens-v1"||ev.key==="studio-bgm-v1"||ev.key==="studio-lang"||ev.key==="brain-shell-mode"||ev.key.indexOf("bf-quiz-")===0){
      refreshSt();
      if(st.joined&&observeLocal()) schedulePush(1500);
    }
  });
  document.addEventListener("visibilitychange",function(){
    if(document.visibilityState!=="visible") return;
    refreshSt();
    if(!st.joined) return;
    var now=Date.now();
    if(now-engine.lastPullAt>30000){ engine.lastPullAt=now; pullAndMerge(false); }
  });
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init);
else init();
})();
