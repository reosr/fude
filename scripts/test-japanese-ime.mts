import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  buildImeIndex,
  buildKanjiReadingMap,
  composeKanjiText,
  convertTextAtCaret,
  findImeMatch,
  normalizeKanaReading,
} from "../lib/japanese-ime";
import {
  gradeTranslationAnswer,
  normalizeJapaneseAnswer,
} from "../lib/translation-practice";
import {
  buildExtraImeVocab,
  buildImeDictionaryEntries,
  type ImeExtraVocabSources,
  type ImeVerbEntry,
  type ImeVocabItem,
} from "../lib/japanese-ime-dictionary";

type VocabGroup = { bab?: number; vocab?: ImeVocabItem[] };
type Bank = {
  questions?: Array<{ keyVocab?: ImeVocabItem[] }>;
};

function loadJson<T>(relativePath: string): T {
  return JSON.parse(
    readFileSync(resolve(process.cwd(), relativePath), "utf8")
  ) as T;
}

const kosakata = loadJson<VocabGroup[]>("data/kosakata.json");
const n3Bunpou = loadJson<VocabGroup[]>("data/n3-bunpou.json");
const bank = loadJson<Bank>("data/translation-practice/bab-48.json");
const verbs = loadJson<ImeVerbEntry[]>("data/kamus-kerja.json");
const extraVocab = buildExtraImeVocab({
  irodori: loadJson<NonNullable<ImeExtraVocabSources["irodori"]>>(
    "data/irodori-vocab.json"
  ),
  jlpt: loadJson<NonNullable<ImeExtraVocabSources["jlpt"]>>(
    "data/openjlpt-vocab.json"
  ),
  ssw: loadJson<NonNullable<ImeExtraVocabSources["ssw"]>>(
    "data/ssw-vocab.json"
  ),
  practical: loadJson<NonNullable<ImeExtraVocabSources["practical"]>>(
    "data/practical-vocab.json"
  ),
  lexicon: loadJson<NonNullable<ImeExtraVocabSources["lexicon"]>>(
    "data/sentence-generator/vocabulary-lexicon.json"
  ),
  katakana: loadJson<NonNullable<ImeExtraVocabSources["katakana"]>>(
    "data/katakana-vocab.json"
  ),
});

const entries = buildImeDictionaryEntries({
  chapterVocab: kosakata.find((group) => Number(group.bab) === 48)?.vocab ?? [],
  keyVocab: (bank.questions ?? []).flatMap((question) => question.keyVocab ?? []),
  dictionaryVocab: [
    ...kosakata.flatMap((group) => group.vocab ?? []),
    ...extraVocab,
  ],
  verbs,
});
const index = buildImeIndex(entries);

const convert = (input: string) => composeKanjiText(input, index) ?? input;

// Kasus yang dipakai saat tuning awal.
const TUNED_CASES: [string, string][] = [
  ["せんせいにほんを", "先生に本を"],
  ["にほんにいきました", "日本に行きました"],
  ["いえのした", "家の下"],
  ["だいがくせいにせんせいは", "大学生に先生は"],
  ["がくせいはせんせいにほんをよみました", "学生は先生に本を読みました"],
  ["しごとをしました", "仕事をしました"],
  ["わたしはがくせいです", "私は学生です"],
  ["にほんごをべんきょうします", "日本語を勉強します"],
  ["みずをのみました", "水を飲みました"],
  ["ほんをかいました", "本を買いました"],
  ["せんせいはがくせいにほんをかわせました", "先生は学生に本を買わせました"],
  ["ほんをかわせてください", "本を買わせてください"],
  ["きのうほんをよみました", "昨日本を読みました"],
  ["それはせんせいのほんでした", "それは先生の本でした"],
  ["がっこうにいきました", "学校に行きました"],
  ["ともだちとあそびました", "友達と遊びました"],
  ["てがみをかきました", "手紙を書きました"],
  ["ごはんをたべます", "ご飯を食べます"],
  ["いまなんじですか", "今何時ですか"],
  ["せんせいとがくせい", "先生と学生"],
  ["ほんをよみました", "本を読みました"],
  ["えいごをべんきょうします", "英語を勉強します"],
  ["わたしはまいにちにほんごをべんきょうします", "私は毎日日本語を勉強します"],
  ["あしたはやすみです", "明日は休みです"],
  ["きょうはさむいです", "今日は寒いです"],
  ["へやのなかにねこがいます", "部屋の中に猫がいます"],
  ["にわにいぬがいます", "庭に犬がいます"],
  ["せんせいにしつもんしました", "先生に質問しました"],
  ["がくせいはせんせいにしつもんしました", "学生は先生に質問しました"],
  ["せんせいはがくせいにほんをよませました", "先生は学生に本を読ませました"],
];

// Kalimat held-out yang tidak dipakai untuk tuning aturan konversi.
const HELD_OUT_CASES: [string, string][] = [
  ["わたしはまいにちがっこうへいきます", "私は毎日学校へ行きます"],
  ["あねはかいしゃでしごとをしました", "姉は会社で仕事をしました"],
  ["きのうはともだちとえいがをみました", "昨日は友達と映画を見ました"],
  ["あさごはんをたべてからがっこうにいきました", "朝ごはんを食べてから学校に行きました"],
  ["ちちはまいにちおちゃをのみます", "父は毎日お茶を飲みます"],
  ["このりんごはたかいです", "このりんごは高いです"],
  ["にわにねこがいます", "庭に猫がいます"],
  ["せんせいはこどもにほんをよませました", "先生は子供に本を読ませました"],
  ["がくせいはしつもんにこたえました", "学生は質問に答えました"],
  ["あしたはやすみです", "明日は休みです"],
  ["あめがふります", "雨が降ります"],
  ["でんしゃでえきへいきました", "電車で駅へ行きました"],
  ["かみをかいました", "紙を買いました"],
  ["はなをみました", "花を見ました"],
  ["つくえのうえにほんがあります", "机の上に本があります"],
  ["わたしのかぞくはよにんです", "私の家族は四人です"],
  ["しごとがおわります", "仕事が終わります"],
  ["ともだちとあそびにいきました", "友達と遊びに行きました"],
  ["せんせいはわたしにほんをよませてくれました", "先生は私に本を読ませてくれました"],
  ["まいあさでんしゃにのります", "毎朝電車に乗ります"],
];

// Kosakata tambahan lintas materi (Irodori, OpenJLPT N5-N1, dll.).
const EXTRA_CASES: [string, string][] = [
  ["まよう", "迷う"],
  ["まよい", "迷い"],
  ["まよいました", "迷いました"],
  ["めいわく", "迷惑"],
  ["まいご", "迷子"],
  ["こうしょう", "交渉"],
  ["けいざい", "経済"],
  ["ふぃーるど", "フィールド"],
  ["ふぃいるど", "フィールド"],
  ["あぱーと", "アパート"],
  ["えれべーたー", "エレベーター"],
  ["かれー", "カレー"],
];

// Partikel harus terpisah dari kata di awal deretan kana.
const PARTICLE_CASES: [string, string][] = [
  ["しゃいんにしりょう", "社員に資料"],
  ["にしりょう", "に資料"],
  ["にしりょうをみせました", "に資料を見せました"],
  ["にほん", "日本"],
  ["にほんごをべんきょうします", "日本語を勉強します"],
  ["でんしゃでえきへいきました", "電車で駅へ行きました"],
  ["ともだちとあそびました", "友達と遊びました"],
  ["かめらでしゃしんをとりました", "カメラで写真を撮りました"],
  ["ははは", "母は"],
  ["はははがくせいです", "母は学生です"],
  ["はは", "母"],
];

// Bentuk bantu ～ておく/～ておきます dkk. tidak boleh dikonversi ke kanji.
const AUX_TE_CASES: [string, string][] = [
  ["よんでおく", "読んでおく"],
  ["よんでおきます", "読んでおきます"],
  ["たべておく", "食べておく"],
  ["たべておきました", "食べておきました"],
  ["おいておいて", "置いておいて"],
  ["きいてみる", "聞いてみる"],
  ["たべてしまう", "食べてしまう"],
  ["よんでくれた", "読んでくれた"],
  ["こども", "子供"],
  ["こどもたち", "子供たち"],
  ["がくせいたち", "学生たち"],
  ["きって", "切手"],
  ["きってをかいました", "切手を買いました"],
];

// Regresi dari audit: konjugasi, single-kanji, katakana, dan bantuan.
const REGRESSION_CASES: [string, string][] = [
  ["たべてもいいですか", "食べてもいいですか"],
  ["だれと", "誰と"],
  ["たべにいきませんか", "食べに行きませんか"],
  ["みにいきます", "見に行きます"],
  ["えをみにいきます", "絵を見に行きます"],
  ["ほんをかいたいです", "本を買いたいです"],
  ["えをかきます", "絵を書きます"],
  ["えんぴつでえをかきます", "鉛筆で絵を書きます"],
  ["へやのなかにねこがいます", "部屋の中に猫がいます"],
  ["つくえのうえにほんがあります", "机の上に本があります"],
  ["せんせいはわたしにほんをよませてくれました", "先生は私に本を読ませてくれました"],
  ["いまなんじですか", "今何時ですか"],
  ["ほんとぺん", "本とペン"],
  ["のーと", "ノート"],
  ["こんびに", "コンビニ"],
  ["そふと", "ソフト"],
  ["でーと", "デート"],
  ["すーぱー", "スーパー"],
  ["4がつ30にち", "4月30日"],
  ["4がつ30にちにいえへかえります", "4月30日に家へ帰ります"],
  ["10がつ", "10月"],
  ["14にち", "14日"],
  ["3こ", "3個"],
  ["5まい", "5枚"],
  ["2ほん", "2本"],
  ["1ぴき", "1匹"],
  ["3かい", "3回"],
  ["3がい", "3階"],
  ["3ぞく", "3足"],
  ["1り", "1人"],
  ["3まんえん", "3万円"],
  ["300にん", "300人"],
  ["50えん", "50円"],
  ["3じかん", "3時間"],
  ["2しゅうかん", "2週間"],
  ["5ねんせい", "5年生"],
  ["いえです", "家です"],
  ["げんきだったとき", "元気だったとき"],
  ["このみせでは", "この店では"],
  ["ねぼうして", "寝坊して"],
  ["あれはしんせつなひとです", "あれは親切な人です"],
  ["きょうははやくかえってもいいですか", "今日は早く帰ってもいいですか"],
  ["もしもんだいがなかったら", "もし問題がなかったら"],
  ["はじめておあいしたさいに", "初めてお会いした際に"],
  ["かいがいへいくさいに", "海外へ行く際に"],
  ["あしをけがした", "足を怪我した"],
  ["せんしゅみたいに", "選手みたいに"],
  ["きょうゆう", "共有"],
  ["ゆうべ", "昨夜"],
  ["あげた", "上げた"],
  ["きょうはあめです", "今日は雨です"],
  ["てにす", "テニス"],
  ["にじゅう", "二十"],
  ["にじゅうろく", "二十六"],
  ["にじゅうにん", "二十人"],
  ["さんぞく", "三足"],
  ["よにん", "四人"],
  ["たなにほんやざっしなどがあります", "棚に本や雑誌などがあります"],
  ["このみせにはほんやぶんぼうぐなどがあります", "この店には本や文房具などがあります"],
  ["みせのまえにくるまがなんだいありますか", "店の前に車が何台ありますか"],
  ["いっかげつになんかいおよぎますか", "一か月に何回泳ぎますか"],
  ["とうきょうからほっかいどうまで", "東京から北海道まで"],
  ["かいしゃかられすとらんまで", "会社からレストランまで"],
  ["あさはじゅーすだけのみます", "朝はジュースだけ飲みます"],
  ["とうきょうとおおさかとどちらがおおきいですか", "東京と大阪とどちらが大きいですか"],
  ["きょうはいえでゆっくりやすみたいです", "今日は家でゆっくり休みたいです"],
  ["まいにちいえでふくしゅうしなければなりません", "毎日家で復習しなければなりません"],
  ["えいがはよくみます", "映画はよく見ます"],
  ["あねはぎたーをひくことができます", "姉はギターを弾くことができます"],
  ["わたしはじてんしゃにのることができます", "私は自転車に乗ることができます"],
  ["としょかんではおおきなこえではなすことができません", "図書館では大きな声で話すことができません"],
  ["このもんだいはこたえなくてもいいです", "この問題は答えなくてもいいです"],
  ["わたしはあねにくすりをかってもらいました", "私は姉に薬を買ってもらいました"],
  ["そふはわたしにおこづかいをくれました", "祖父は私にお小遣いをくれました"],
  ["わたしはいもうとにえほんをよんであげました", "私は妹に絵本を読んであげました"],
  ["そんちょうさんがわたしたちにみちをあんないしてくださいました", "村長さんが私たちに道を案内してくださいました"],
  ["ふーどつきのこーとをきます", "フード付きのコートを着ます"],
  ["しつもんがあったら", "質問があったら"],
  ["せんせいもしょうたいされた", "先生も招待された"],
  ["しゅさいしゃはゆうしょうした", "主催者は優勝した"],
  ["かわにすてられたはいきぶつです", "川に捨てられた廃棄物です"],
  ["かざんがふんかしたあと", "火山が噴火したあと"],
  ["こどもたちはちちにまいにちくすりをのまされました", "子供たちは父に毎日薬を飲まされました"],
  ["このくらすでだれがいちばんうたがじょうずですか", "このクラスで誰が一番歌が上手ですか"],
  ["まえのへやはあまりきれいじゃありませんでした", "前の部屋は余りきれいじゃありませんでした"],
  ["てれびはあまりみませんが", "テレビは余り見ませんが"],
  ["りょこうしたいです", "旅行したいです"],
  ["きのうはあまりべんきょうしたくありませんでした", "昨日は余り勉強したくありませんでした"],
  ["せんせいになりたかったです", "先生になりたかったです"],
  ["このまちのゆうめいなこうえんをしっていますか", "この町の有名な公園を知っていますか"],
  ["ここでぼーるあそびをしてはいけません", "ここでボール遊びをしてはいけません"],
  ["このいけにさかなをいれてはいけません", "この池に魚を入れてはいけません"],
  ["でんわがなりました", "電話が鳴りました"],
  ["ちぇんさんはいしゃですか", "チェンさんは医者ですか"],
  ["はははいしゃだ", "母は医者だ"],
  ["はをみがいてから", "歯を磨いてから"],
  ["いつからはじまりますか", "いつから始まりますか"],
  ["えいがかんへいこうか", "映画館へ行こうか"],
  ["さんぽにいきましょう", "散歩に行きましょう"],
  ["やまへいくつもりです", "山へ行くつもりです"],
  ["がくひはいつはらえばいいですか", "学費はいつ払えばいいですか"],
  ["あのちゅうしゃじょうはいつもいっぱいです", "あの駐車場はいつもいっぱいです"],
  ["いっぱいのみましょう", "一杯飲みましょう"],
  ["ほんしゃにおおきいかいぎしつができました", "本社に大きい会議室ができました"],
  ["ふるいえのかいちくをこうむてんにたのんだ", "古い家の改築を工務店に頼んだ"],
  ["ばくだいなひようがかかる", "莫大な費用が掛かる"],
  ["きそされずにしゃくほうされた", "起訴されずに釈放された"],
  ["しないがくせいはあんでぃさんです", "しない学生はアンディさんです"],
  ["ちいさなもりみたいに", "小さな森みたいに"],
  ["おわかれかいがひらかれるのはらいしゅうのきんようびです", "お別れ会が開かれるのは来週の金曜日です"],
  ["いまにあるてーぶるをふいてください", "居間にあるテーブルを拭いてください"],
  ["かれはまじめだし、ねっしんだし", "彼は真面目だし、熱心だし"],
  ["このまちはしずかだし、くうきもきれいだし", "この町は静かだし、空気もきれいだし"],
  ["しゅくだいもないし、ひまです", "宿題もないし、暇です"],
  ["あたまがいたくなります", "頭が痛くなります"],
  ["つかれにくくなります", "疲れにくくなります"],
  ["でんきをつけてください", "電気をつけてください"],
  ["あせをたくさんかいていますね", "汗をたくさんかいていますね"],
  ["ぞうにのったことがありますか", "象に乗ったことがありますか"],
  ["みせたずをみせる", "見せた図を見せる"],
  ["あのびるのにかいにほんやができます", "あのビルの二階に本屋ができます"],
  ["ぎゅうにゅうをのみすぎないでください", "牛乳を飲みすぎないでください"],
  ["ひきだしにたいせつなてがみがしまってあります", "引き出しに大切な手紙がしまってあります"],
  ["もうしこみをうけつけているといういみです", "申し込みを受け付けているという意味です"],
  ["はいつものねだんよりやすいといういみです", "はいつもの値段より安いという意味です"],
  ["よんじゅっぷんぐらいはしります", "四十分ぐらい走ります"],
  ["ちちほどはやくおきないです", "父ほど早く起きないです"],
  ["いちばんはやくもうしこんだひとがぷれぜんとをもらいます", "一番早く申し込んだ人がプレゼントをもらいます"],
  ["びじゅつかんへえをみにいきます", "美術館へ絵を見に行きます"],
  ["くるまにのるよりあるいたほうがいいとおもいます", "車に乗るより歩いたほうがいいと思います"],
  ["はやくおきろ", "早く起きろ"],
  ["おきろ", "起きろ"],
  ["まどをしめろ", "窓を閉めろ"],
  ["しめろ", "閉めろ"],
  ["このへやはあかるくて", "この部屋は明るくて"],
  ["このへやはあかるくてひろいです", "この部屋は明るくて広いです"],
  ["このへん", "この辺"],
  ["このへんを", "この辺を"],
  ["このみせまでのちずをかいてくださいませんか", "この店までの地図を書いてくださいませんか"],
  ["まだむずかしい", "まだ難しい"],
  ["いちにちじゅうねていられたのに", "一日中寝ていられたのに"],
  ["このどあをかってにあけるな", "このドアを勝手に開けるな"],
  ["ここでひをつけるな", "ここで火をつけるな"],
  ["はくるまがゆっくりはしるといういみです", "は車がゆっくり走るという意味です"],
  ["りなさんはあしたのじゅぎょうはやすみだといっていました", "リナさんは明日の授業は休みだと言っていました"],
  ["くじごろいくとつたえていただけませんか", "九時ごろ行くと伝えていただけませんか"],
  ["ともだちはらいしゅうのかいぎがちゅうしになったといっていました", "友達は来週の会議が中止になったと言っていました"],
  ["このはしはひゃくねんまえにたてられました", "この橋は百年前に建てられました"],
  ["ねむれませんでした", "眠れませんでした"],
  ["うたわれています", "歌われています"],
  ["おこなわれます", "行われます"],
  ["よみにくい", "読みにくい"],
  ["すべりやすい", "滑りやすい"],
  ["くじごろ", "九時ごろ"],
  ["わたしはかれのなまえをしっています", "私は彼の名前を知っています"],
  ["このまちのゆうめいなこうえんをしっていますか", "この町の有名な公園を知っていますか"],
  ["あしたはいいてんきになりそうです", "明日はいい天気になりそうです"],
  ["そんなやすいきゅうりょう", "そんな安い給料"],
  ["つまとならへいきます", "妻と奈良へ行きます"],
  ["ちかてつできます", "地下鉄で来ます"],
  ["しちがつここのかです", "七月九日です"],
  ["あねとみます", "姉と見ます"],
  ["しょくばでなにかあったんですか", "職場で何かあったんですか"],
  ["もんだいをときました", "問題を解きました"],
  ["はじめてあったのは", "初めて会ったのは"],
  ["あのひとにはどこかであったようなきがする", "あの人にはどこかで会ったような気がする"],
  ["こわれてなきそうです", "壊れて泣きそうです"],
  ["せつめいしかけたが", "説明しかけたが"],
  ["おおさかについてから", "大阪に着いてから"],
  ["さむいせいで", "寒いせいで"],
  ["あうたびに", "会うたびに"],
  ["すいようびでしたっけ", "水曜日でしたっけ"],
  ["あたたかくなるにつれて", "暖かくなるにつれて"],
  ["ねだんがたかいわりに", "値段が高いわりに"],
  ["がくせいのくせに", "学生のくせに"],
  ["せんしゅみたいにはやくおよぎたいです", "選手みたいに速く泳ぎたいです"],
  ["このじてんしゃははやいことははやいが", "この自転車は速いことは速いが"],
  ["おとどけいたします", "お届け致します"],
  ["おしはらいはかのうでしょうか", "お支払いは可能でしょうか"],
  ["ごみのもんだい", "ごみの問題"],
  ["となりにすんでいるひとがかっているいぬ", "隣に住んでいる人が飼っている犬"],
  ["くるまをとめる", "車を止める"],
  ["じかんがたつにつれて", "時間がたつにつれて"],
  ["じしんをもってこたえた", "自信を持って答えた"],
  ["せきがあいていなかった", "席が空いていなかった"],
  ["おかねがかかりやすい", "お金が掛かりやすい"],
  ["きたみちをもどる", "来た道を戻る"],
  ["あさからすいどうのみずをだしっぱなしにしている", "朝から水道の水を出しっぱなしにしている"],
  ["まどをあけっぱなしででかけてしまった", "窓を開けっぱなしで出かけてしまった"],
  ["でんしゃのなかでずっとたちっぱなしだった", "電車の中でずっと立ちっぱなしだった"],
  ["あさまでおきっぱなしで", "朝まで起きっぱなしで"],
  ["おきっぱなしにしないでください", "起きっぱなしにしないでください"],
  ["でんきをつけっぱなしで", "電気をつけっぱなしで"],
  ["このふくのいろはわたしにははでっぽい", "この服の色は私には派手っぽい"],
  ["わすれっぽいかのじょは", "忘れっぽい彼女は"],
  ["かれはおこりっぽいので", "彼は怒りっぽいので"],
  ["あんなにかなしいさいがいのにゅーすはしんじがたい", "あんなに悲しい災害のニュースは信じがたい"],
  ["あんならんぼうなことばはゆるしがたい", "あんな乱暴な言葉は許しがたい"],
  ["さくらをみたときのきもちはことばであらわしがたい", "桜を見たときの気持ちは言葉で表しがたい"],
  ["せいふのけっていはじゅうみんにとってうけいれがたい", "政府の決定は住民にとって受け入れがたい"],
  ["かれはわたしにとってちかづきがたいそんざいだ", "彼は私にとって近づきがたい存在だ"],
  ["こんなにおもいにもつをもてるわけがない", "こんなに重い荷物を持てる訳がない"],
  ["たくさんたべてもおかしくない", "たくさん食べてもおかしくない"],
  ["かえってわすれてしまった", "かえって忘れてしまった"],
  ["べんきょうできた", "勉強できた"],
  ["でんわがなった", "電話が鳴った"],
  ["にわでやさいをつくりはじめた", "庭で野菜を作り始めた"],
  ["さっかーのしあいをなまでみたのをきっかけに", "サッカーの試合を生で見たのをきっかけに"],
  ["へやはきれいなどころか", "部屋はきれいなどころか"],
  ["つめたいのみもの", "冷たい飲み物"],
];

// Aturan khusus yang pernah rusak.
const EDGE_CASES: Array<[string, string | null]> = [
  ["ました", null],
  ["でした", null],
  ["かわせ", null],
  ["かわせて", "買わせて"],
  ["いえのした", "家の下"],
  ["かわせてください", "買わせてください"],
  ["ておく", null],
  ["ておきます", null],
  ["してある", null],
  ["でしょう", null],
  ["について", null],
  ["になります", null],
  ["くださいました", null],
  ["つもり", null],
  ["ことば", "言葉"],
  ["ここのつ", "九つ"],
];

let failures = 0;

function checkCases(name: string, cases: [string, string][]) {
  const failed = cases
    .map(([input, expected]) => ({ input, expected, actual: convert(input) }))
    .filter((row) => row.actual !== row.expected);
  const passed = cases.length - failed.length;
  console.log(name + ": " + passed + "/" + cases.length + " lolos");
  if (failed.length) {
    failures += failed.length;
    for (const row of failed) {
      console.log("  GAGAL " + row.input + " -> " + row.actual + " (harusnya " + row.expected + ")");
    }
  }
}

function checkEdgeCases() {
  const failed: Array<{ input: string; expected: string | null; actual: string | null }> = [];
  for (const [input, expected] of EDGE_CASES) {
    const actual = composeKanjiText(input, index);
    if (actual !== expected) failed.push({ input, expected, actual });
  }
  const noSuggestion = [
    "ました",
    "でした",
    "かわせ",
    "ておく",
    "ておきます",
    "してある",
    // Katakana yang sudah jadi tidak boleh ditawarkan/digarisbawahi lagi.
    "スーパー",
    "母はスーパーへ行きます",
  ];
  // Setelah 子ども di-commit, mengetik たち tidak boleh jadi 立ち.
  const suffixAfterCommit = findImeMatch("子どもたち", 5, index, {}, 3);
  if (suffixAfterCommit) {
    failed.push({
      input: "findImeMatch(子どもたち, floor=3)",
      expected: "null",
      actual: JSON.stringify(suffixAfterCommit.candidates.map((c) => c.kanji)),
    });
  }
  for (const input of noSuggestion) {
    const match = findImeMatch(input, input.length, index);
    if (match) {
      failed.push({ input: "findImeMatch(" + input + ")", expected: "null", actual: JSON.stringify(match.candidates.map((c) => c.kanji)) });
    }
  }
  const total = EDGE_CASES.length + noSuggestion.length + 1;
  console.log("edge: " + (total - failed.length) + "/" + total + " lolos");
  if (failed.length) {
    failures += failed.length;
    for (const row of failed) {
      console.log("  GAGAL " + row.input + " -> " + row.actual + " (harusnya " + row.expected + ")");
    }
  }
}

function checkReadingGrading() {
  const readings = new Map(buildKanjiReadingMap(entries));
  // Homograf yang belum tentu ada di kedua bacaan pada kamus uji.
  readings.set("昨夜", ["さくや", "ゆうべ"]);
  const cases: Array<[string, string, boolean]> = [
    ["14人", "十四人", true],
    ["3足", "三足", true],
    ["3ぞく", "さんぞく", true],
    ["方がいい", "ほうがいい", true],
    ["方がいい", "かたがいい", true],
    ["昨夜", "ゆうべ", true],
    ["昨夜", "さくや", true],
    ["明後日", "あさって", true],
    ["何", "なん", true],
    ["何", "なに", true],
  ];
  const failed = cases.filter(
    ([answer, input, expected]) =>
      gradeTranslationAnswer({ answer, accepted: [] }, input, readings)
        .correct !== expected
  );
  const reorderQuestion = {
    answer: "だれと図書館で勉強しますか。友達と勉強します。",
    accepted: ["だれととしょかんでべんきょうしますか。ともだちとべんきょうします。"],
    keyVocab: [
      { kanji: "だれと", kana: "だれと", meaning: "dengan siapa" },
      { kanji: "図書館", kana: "としょかん", meaning: "perpustakaan" },
      { kanji: "友達", kana: "ともだち", meaning: "teman" },
    ],
  };
  const reorderCases: Array<[string, boolean]> = [
    ["図書館で誰と勉強しますか。友達と勉強します", true],
    ["図書館でだれと勉強しますか。友達と勉強します。", true],
    ["図書館で誰と勉強しますか。友達と勉強しますか", false],
  ];
  for (const [input, expected] of reorderCases) {
    if (
      gradeTranslationAnswer(reorderQuestion, input, readings).correct !==
      expected
    ) {
      failed.push([reorderQuestion.answer, input, expected]);
    }
  }
  const total = cases.length + reorderCases.length;
  console.log(
    "grading: " + (total - failed.length) + "/" + total + " lolos"
  );
  if (failed.length) {
    failures += failed.length;
    for (const [answer, input] of failed) {
      console.log("  GAGAL " + answer + " vs " + input);
    }
  }
}

function checkLearnedRanking() {
  const learned = { かみ: { 髪: 5 } };
  const checks: Array<[string, boolean]> = [
    [
      "default: " + convert("かみをかいました"),
      convert("かみをかいました") === "紙を買いました",
    ],
    [
      "learned sentence: " + (composeKanjiText("かみをかいました", index, learned) ?? ""),
      composeKanjiText("かみをかいました", index, learned) === "髪を買いました",
    ],
    [
      "learned single: " + (findImeMatch("かみ", 2, index, learned)?.candidates[0]?.kanji ?? ""),
      findImeMatch("かみ", 2, index, learned)?.candidates[0]?.kanji === "髪",
    ],
  ];
  const failed = checks.filter(([, ok]) => !ok);
  console.log("learned: " + (checks.length - failed.length) + "/" + checks.length + " lolos");
  if (failed.length) {
    failures += failed.length;
    for (const [label] of failed) console.log("  GAGAL " + label);
  }
}

function checkVocabSweep() {
  const terms: Array<{ kanji: string; kana: string }> = [];
  for (const group of kosakata) {
    for (const item of group.vocab ?? []) {
      if (item.kanji && item.kana) {
        terms.push({ kanji: item.kanji, kana: item.kana });
      }
    }
  }
  for (const group of n3Bunpou) {
    for (const item of group.vocab ?? []) {
      if (item.kanji && item.kana) {
        terms.push({ kanji: item.kanji, kana: item.kana });
      }
    }
  }
  let total = 0;
  const failed: string[] = [];
  for (const term of terms) {
    if (/[～~]/.test(term.kanji)) continue;
    if (!/[\u4e00-\u9fff\u30a0-\u30ff]/.test(term.kanji)) continue;
    const kana = normalizeKanaReading(term.kana);
    if (kana.length < 2) continue;
    // Hanya uji kosakata yang bacaannya tidak homograf (tidak ambigu).
    const surfaces = new Set((index.get(kana) ?? []).map((e) => e.kanji));
    if (surfaces.size !== 1 || !surfaces.has(term.kanji)) continue;
    total += 2;
    const single = composeKanjiText(kana, index) ?? kana;
    if (single !== term.kanji) {
      failed.push(kana + " -> " + single + " (harusnya " + term.kanji + ")");
    }
    const withParticle =
      composeKanjiText(kana + "を", index) ?? kana + "を";
    if (withParticle !== term.kanji + "を") {
      failed.push(
        kana + "を -> " + withParticle + " (harusnya " + term.kanji + "を)"
      );
    }
  }
  console.log(
    "vocab-sweep: " + (total - failed.length) + "/" + total + " lolos"
  );
  if (failed.length) {
    failures += failed.length;
    for (const row of failed.slice(0, 20)) console.log("  GAGAL " + row);
  }
}

function simulateTyping(keys: string): string {
  let value = "";
  let pending: number | null = null;
  let caret = 0;
  for (const ch of keys) {
    const raw = value.slice(0, caret) + ch + value.slice(caret);
    const rawCaret = caret + ch.length;
    let pendingPosition = pending;
    const prev = value;
    if (
      pendingPosition !== null &&
      !(
        raw.length > prev.length &&
        rawCaret > pendingPosition &&
        raw.startsWith(prev.slice(0, pendingPosition)) &&
        raw.endsWith(prev.slice(pendingPosition))
      )
    ) {
      pendingPosition = null;
    }
    const converted = convertTextAtCaret(raw, rawCaret, pendingPosition);
    value = converted.value;
    caret = converted.caret;
    pending = converted.nextPendingPosition;
  }
  return value;
}

function checkTypingCases() {
  const cases: [string, string][] = [
    ["sonna", "そんな"],
    ["sonnna", "そんな"],
    ["nnna", "んな"],
    ["konnichiha", "こんにちは"],
    ["kanna", "かんな"],
    ["shainni", "しゃいんに"],
  ];
  const failed = cases
    .map(([keys, expected]) => ({
      keys,
      expected,
      actual: simulateTyping(keys),
    }))
    .filter((row) => row.actual !== row.expected);
  console.log(
    "typing: " + (cases.length - failed.length) + "/" + cases.length + " lolos"
  );
  if (failed.length) {
    failures += failed.length;
    for (const row of failed) {
      console.log(
        "  GAGAL " + row.keys + " -> " + row.actual + " (harusnya " + row.expected + ")"
      );
    }
  }
}

function checkLeadingMarks() {
  const idx = buildImeIndex([
    { kanji: "パソコン", kana: "パソコン", meaning: "" },
    {
      kanji: "書く",
      kana: "かく",
      meaning: "",
      baseVerb: { kanji: "書く", kana: "かく", type: "Godan" },
    },
    { kanji: "来ました", kana: "きました", meaning: "" },
  ]);
  const cases: [string, string][] = [
    ["ーぱそこんでかきました", "ーパソコンで書きました"],
    ["？ぱそこんでかきました", "パソコンで書きました"],
  ];
  const failed = cases
    .map(([input, expected]) => ({
      input,
      expected,
      actual: findImeMatch(input, input.length, idx)?.composed?.kanji ?? "",
    }))
    .filter((row) => row.actual !== row.expected);
  console.log(
    "leading-marks: " + (cases.length - failed.length) + "/" + cases.length + " lolos"
  );
  if (failed.length) {
    failures += failed.length;
    for (const row of failed) {
      console.log(
        "  GAGAL " + row.input + " -> " + row.actual + " (harusnya " + row.expected + ")"
      );
    }
  }
}

function checkOkuriganaAfterKanji() {
  const idx = buildImeIndex([
    { kanji: "パソコン", kana: "パソコン", meaning: "" },
    { kanji: "来ました", kana: "きました", meaning: "" },
    { kanji: "公園", kana: "こうえん", meaning: "" },
    { kanji: "午後", kana: "ごご", meaning: "" },
    {
      kanji: "書く",
      kana: "かく",
      meaning: "",
      baseVerb: { kanji: "書く", kana: "かく", type: "Godan" },
    },
  ]);
  const checks: Array<[string, boolean]> = [
    [
      "okurigana 書きました tidak disarankan ganti",
      findImeMatch("書きました", 5, idx) === null,
    ],
    [
      "okurigana 書きましたね tetap tidak disarankan ganti",
      findImeMatch("書きましたね", 6, idx) === null,
    ],
    [
      "kata baru setelah kanji tetap bisa jadi kanji",
      findImeMatch("午後こうえん", 6, idx)?.candidates[0]?.kanji ===
        "公園",
    ],
    [
      "kata baru setelah tanda baca tetap disarankan",
      findImeMatch("書きました。ぱそこん", "書きました。ぱそこん".length, idx)
        ?.candidates[0]?.kanji === "パソコン",
    ],
  ];
  const failed = checks.filter(([, ok]) => !ok);
  console.log(
    "okurigana: " + (checks.length - failed.length) + "/" + checks.length + " lolos"
  );
  if (failed.length) {
    failures += failed.length;
    for (const [label] of failed) console.log("  GAGAL " + label);
  }
}

function checkSegmentedUnderlines() {
  const idx = buildImeIndex([
    { kanji: "パソコン", kana: "ぱそこん", meaning: "" },
    { kanji: "来ました", kana: "きました", meaning: "" },
    { kanji: "公園", kana: "こうえん", meaning: "" },
    {
      kanji: "書く",
      kana: "かく",
      meaning: "",
      baseVerb: { kanji: "書く", kana: "かく", type: "Godan" },
    },
    {
      kanji: "行く",
      kana: "いく",
      meaning: "",
      baseVerb: { kanji: "行く", kana: "いく", type: "Godan" },
    },
    {
      kanji: "居る",
      kana: "いる",
      meaning: "",
      baseVerb: { kanji: "居る", kana: "いる", type: "Ichidan" },
    },
  ]);
  const input = "ぱそこんでかきました。";
  const match = findImeMatch(input, input.length, idx);
  const underlineTexts = match
    ? match.underlines.map((span) => input.slice(span.start, span.end))
    : [];
  const mid = findImeMatch(input, 5, idx);
  const midUnderlines = mid
    ? mid.underlines.map((span) => input.slice(span.start, span.end))
    : [];
  const progressive = "こうえんにいっています";
  const progressiveMatch = findImeMatch(
    progressive,
    progressive.length,
    idx
  );
  const readings = buildKanjiReadingMap([
    { kanji: "書きました", kana: "かきました", meaning: "" },
    { kanji: "姉", kana: "あね", meaning: "" },
  ]);
  const checks: Array<[string, boolean]> = [
    [
      "tanda baca tetap memunculkan saran",
      match?.candidates[0]?.kanji === "書きました",
    ],
    [
      "garis bawah dipisah per kata",
      underlineTexts.join("|") === "ぱそこん|かきました",
    ],
    [
      "garis bawah tetap lengkap saat caret di tengah",
      midUnderlines.join("|") === "ぱそこん|かきました",
    ],
    [
      "kanji dan kana dinilai setara",
      normalizeJapaneseAnswer("姉と書きました", readings) === "あねとかきました",
    ],
    [
      "います setelah て tetap kana",
      progressiveMatch?.composed?.kanji === "公園に行っています" &&
        progressiveMatch.candidates.every((c) => !c.kanji.includes("居")),
    ],
    [
      "saran mengikuti kata aktif, bukan gabungan kalimat",
      progressiveMatch?.candidates[0]?.kanji === "行って",
    ],
  ];
  const failed = checks.filter(([, ok]) => !ok);
  console.log(
    "segmented: " + (checks.length - failed.length) + "/" + checks.length + " lolos"
  );
  if (failed.length) {
    failures += failed.length;
    for (const [label] of failed) console.log("  GAGAL " + label);
  }
}

checkCases("tuned", TUNED_CASES);
checkCases("held-out", HELD_OUT_CASES);
checkCases("extra-vocab", EXTRA_CASES);
checkCases("particle", PARTICLE_CASES);
checkCases("aux-te", AUX_TE_CASES);
checkCases("regression", REGRESSION_CASES);
checkEdgeCases();
checkLeadingMarks();
checkOkuriganaAfterKanji();
checkSegmentedUnderlines();
checkTypingCases();
checkVocabSweep();
checkReadingGrading();
checkLearnedRanking();

if (failures > 0) {
  console.error("Total gagal: " + failures);
  process.exitCode = 1;
} else {
  console.log("Semua test IME lolos.");
}
