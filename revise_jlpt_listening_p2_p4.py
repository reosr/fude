#!/usr/bin/env python3
"""Safely revise selected Fude JLPT listening questions in the local repo.

Changes 14 N4 Part 2 questions and 25 N5/N4 Part 4 quick-response questions.
Default mode is dry-run. Use --apply to create a timestamped backup and update
only those records in data/jlpt.json. Audio files are not changed or generated.
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path.cwd()
DATA_PATH = ROOT / "data" / "jlpt.json"

PATCH = {
    "n4-set-1": {
        9: {
            "dialogue": [
                ("female", "山本さん、明日の発表の準備はできましたか。"),
                ("male", "だいたいできましたが、最後のページに写真を入れていません。"),
                ("female", "では、今日の午後に写真を入れて、三時までに私に送ってください。"),
                ("male", "わかりました。送ったあと、資料を印刷すればいいですか。"),
                ("female", "はい。先に内容を確認したいので、印刷はそのあとにしてください。"),
            ],
            "options": [
                "<ruby>最後<rt>さいご</rt></ruby>のページに<ruby>写真<rt>しゃしん</rt></ruby>を<ruby>入<rt>い</rt></ruby>れます。",
                "<ruby>発表<rt>はっぴょう</rt></ruby>の<ruby>資料<rt>しりょう</rt></ruby>を<ruby>印刷<rt>いんさつ</rt></ruby>します。",
                "<ruby>先生<rt>せんせい</rt></ruby>に<ruby>電話<rt>でんわ</rt></ruby>をします。",
                "<ruby>発表<rt>はっぴょう</rt></ruby>の<ruby>練習<rt>れんしゅう</rt></ruby>をします。",
            ],
            "answer": 0,
            "explanation": "Pria itu belum memasukkan foto ke halaman terakhir. Ia diminta melengkapinya dan mengirimkannya sebelum pukul tiga. Mencetak dokumen dilakukan setelah isinya diperiksa.",
        },
        10: {
            "dialogue": [
                ("male", "すみません。料理を注文してから十五分たちましたが、まだ来ません。"),
                ("female", "申し訳ありません。今、厨房に確認します。"),
                ("male", "もう少し時間がかかりますか。あまり時間がないんです。"),
                ("female", "あと十分ほどでお持ちできます。先に飲み物をお持ちしましょうか。"),
                ("male", "いいえ、料理と一緒で大丈夫です。"),
            ],
            "options": [
                "<ruby>五分<rt>ごふん</rt></ruby>ぐらいです。",
                "<ruby>十分<rt>じゅっぷん</rt></ruby>ぐらいです。",
                "<ruby>十五分<rt>じゅうごふん</rt></ruby>ぐらいです。",
                "<ruby>二十分<rt>にじゅっぷん</rt></ruby>ぐらいです。",
            ],
            "answer": 1,
            "explanation": "Pria itu sudah menunggu lima belas menit, tetapi pertanyaannya menanyakan waktu tunggu tambahan. Pelayan mengatakan makanan akan datang sekitar sepuluh menit lagi.",
        },
        11: {
            "dialogue": [
                ("female", "来週からの新しい日本語クラスは、火曜日と木曜日でしたよね。"),
                ("male", "その予定でしたが、先生の都合で火曜日は水曜日に変わりました。"),
                ("female", "では、水曜日と木曜日ですね。時間は前と同じですか。"),
                ("male", "はい、どちらも午後六時半からです。教室も変わりません。"),
            ],
            "options": [
                "<ruby>火曜日<rt>かようび</rt></ruby>と<ruby>木曜日<rt>もくようび</rt></ruby>",
                "<ruby>水曜日<rt>すいようび</rt></ruby>と<ruby>金曜日<rt>きんようび</rt></ruby>",
                "<ruby>水曜日<rt>すいようび</rt></ruby>と<ruby>木曜日<rt>もくようび</rt></ruby>",
                "<ruby>火曜日<rt>かようび</rt></ruby>と<ruby>金曜日<rt>きんようび</rt></ruby>",
            ],
            "answer": 2,
            "explanation": "Jadwal awalnya Selasa dan Kamis, tetapi karena perubahan jadwal pengajar, kelas Selasa dipindahkan ke Rabu. Jadwal akhirnya Rabu dan Kamis.",
        },
        12: {
            "dialogue": [
                ("female", "この電車で空港まで行けますか。"),
                ("male", "はい。ただ、この電車は各駅に止まるので、一時間ぐらいかかります。"),
                ("female", "次の駅で急行に乗り換えると、どのくらいですか。"),
                ("male", "乗り換えれば、空港まで三十五分で着きます。急行は次のホームから出ます。"),
                ("female", "それなら、次の駅で乗り換えます。"),
            ],
            "options": [
                "<ruby>三十分<rt>さんじゅっぷん</rt></ruby>",
                "<ruby>三十五分<rt>さんじゅうごふん</rt></ruby>",
                "<ruby>四十分<rt>よんじゅっぷん</rt></ruby>",
                "<ruby>一時間<rt>いちじかん</rt></ruby>",
            ],
            "answer": 1,
            "explanation": "Kereta biasa membutuhkan sekitar satu jam. Jika berganti ke kereta ekspres di stasiun berikutnya, perjalanan ke bandara memerlukan tiga puluh lima menit.",
        },
        13: {
            "question": "<ruby>男の人<rt>おとこのひと</rt></ruby>は<ruby>旅行中<rt>りょこうちゅう</rt></ruby>、<ruby>毎朝<rt>まいあさ</rt></ruby><ruby>何を<rt>なにを</rt></ruby>しましたか。",
            "spokenQuestion": "男の人は旅行中、毎朝何をしましたか。",
            "dialogue": [
                ("female", "旅行はどうでしたか。山にも行ったんですか。"),
                ("male", "最初は山へ行くつもりでしたが、二日目は雨だったのでやめました。"),
                ("female", "それで、何をしたんですか。"),
                ("male", "海の近くのホテルに三日泊まって、毎朝海で泳ぎました。最終日は町を少し歩きました。"),
            ],
            "options": [
                "<ruby>山<rt>やま</rt></ruby>に<ruby>登<rt>のぼ</rt></ruby>りました。",
                "<ruby>海<rt>うみ</rt></ruby>で<ruby>泳<rt>およ</rt></ruby>ぎました。",
                "<ruby>美術館<rt>びじゅつかん</rt></ruby>へ<ruby>行<rt>い</rt></ruby>きました。",
                "<ruby>町<rt>まち</rt></ruby>を<ruby>歩<rt>ある</rt></ruby>きました。",
            ],
            "answer": 1,
            "explanation": "Pria itu membatalkan rencana pergi ke gunung karena hujan. Ia berenang di laut setiap pagi. Berjalan-jalan di kota hanya dilakukan pada hari terakhir.",
        },
        14: {
            "dialogue": [
                ("male", "この書類は、いつまでに出せばいいですか。"),
                ("female", "金曜日までです。ただし、受付は午後五時に閉まりますから、その前に出してください。"),
                ("male", "金曜日の五時半では間に合いませんか。"),
                ("female", "申し訳ありません。五時を過ぎると受け取れません。木曜日でも大丈夫ですよ。"),
                ("male", "わかりました。金曜日の四時までに持って来ます。"),
            ],
            "options": [
                "<ruby>木曜日<rt>もくようび</rt></ruby>の<ruby>午後五時<rt>ごごごじ</rt></ruby>まで",
                "<ruby>金曜日<rt>きんようび</rt></ruby>の<ruby>午後五時<rt>ごごごじ</rt></ruby>まで",
                "<ruby>金曜日<rt>きんようび</rt></ruby>の<ruby>午後五時半<rt>ごごごじはん</rt></ruby>まで",
                "<ruby>土曜日<rt>どようび</rt></ruby>の<ruby>午前中<rt>ごぜんちゅう</rt></ruby>まで",
            ],
            "answer": 1,
            "explanation": "Batas terakhirnya adalah Jumat sebelum pukul lima sore, karena loket tutup pada pukul tersebut. Kamis juga boleh, tetapi bukan batas terakhir.",
        },
        15: {
            "question": "<ruby>昼<rt>ひる</rt></ruby>の<ruby>定食<rt>ていしょく</rt></ruby>はいくらぐらいですか。",
            "spokenQuestion": "昼の定食はいくらぐらいですか。",
            "dialogue": [
                ("female", "駅の近くに新しいレストランができたそうですよ。"),
                ("male", "昼の定食はいくらぐらいですか。"),
                ("female", "魚の定食なら千円ぐらいです。飲み物は別で、二百円かかるそうです。"),
                ("male", "では、定食だけにします。夜はもっと高いんですか。"),
                ("female", "夜は千五百円ぐらいだそうです。"),
            ],
            "options": [
                "<ruby>五百円<rt>ごひゃくえん</rt></ruby>ぐらい",
                "<ruby>千円<rt>せんえん</rt></ruby>ぐらい",
                "<ruby>千二百円<rt>せんにひゃくえん</rt></ruby>ぐらい",
                "<ruby>千五百円<rt>せんごひゃくえん</rt></ruby>ぐらい",
            ],
            "answer": 1,
            "explanation": "Makan siang berupa set menu ikan sekitar seribu yen. Minuman dikenakan biaya terpisah, sedangkan harga makan malam sekitar seribu lima ratus yen.",
        },
    },
    "n4-set-2": {
        9: {
            "dialogue": [
                ("female", "次のバスは何時に出ますか。"),
                ("male", "予定では九時ですが、今日は道路が混んでいて、十分遅れるそうです。"),
                ("female", "では、九時に来ても間に合いませんね。"),
                ("male", "はい。今日のバスは九時十分に出ます。"),
                ("female", "わかりました。少し早く行って待ちます。"),
            ],
            "options": [
                "<ruby>九時<rt>くじ</rt></ruby>",
                "<ruby>九時十分<rt>くじじゅっぷん</rt></ruby>",
                "<ruby>九時半<rt>くじはん</rt></ruby>",
                "<ruby>十時<rt>じゅうじ</rt></ruby>",
            ],
            "answer": 1,
            "explanation": "Jadwal biasanya pukul sembilan, tetapi hari ini bus terlambat sepuluh menit. Jadi, bus berangkat pukul 09.10.",
        },
        10: {
            "dialogue": [
                ("female", "このシャツは三千円ですか。"),
                ("male", "はい。でも、今日は二割引きです。レジで割引になります。"),
                ("female", "ということは、いくらになりますか。"),
                ("male", "六百円引きですから、二千四百円です。"),
                ("female", "では、それをお願いします。"),
            ],
            "options": [
                "<ruby>二千円<rt>にせんえん</rt></ruby>",
                "<ruby>二千四百円<rt>にせんよんひゃくえん</rt></ruby>",
                "<ruby>二千五百円<rt>にせんごひゃくえん</rt></ruby>",
                "<ruby>三千円<rt>さんぜんえん</rt></ruby>",
            ],
            "answer": 1,
            "explanation": "Diskon dua puluh persen dari tiga ribu yen adalah enam ratus yen. Harga akhirnya dua ribu empat ratus yen.",
        },
        11: {
            "dialogue": [
                ("male", "駅から会場までは、歩いてどのくらいかかりますか。"),
                ("female", "まっすぐ行けば十分ぐらいです。バスなら五分ですが、今日は道が混んでいます。"),
                ("male", "バスを待つ時間もありますね。"),
                ("female", "そうですね。歩いたほうが早いかもしれません。"),
            ],
            "options": [
                "<ruby>五分<rt>ごふん</rt></ruby>ぐらい",
                "<ruby>十分<rt>じゅっぷん</rt></ruby>ぐらい",
                "<ruby>十五分<rt>じゅうごふん</rt></ruby>ぐらい",
                "<ruby>二十分<rt>にじゅっぷん</rt></ruby>ぐらい",
            ],
            "answer": 1,
            "explanation": "Pertanyaan menanyakan waktu berjalan kaki. Perjalanan dengan berjalan kaki sekitar sepuluh menit; lima menit adalah perkiraan jika naik bus tanpa memperhitungkan kemacetan dan waktu menunggu.",
        },
        12: {
            "dialogue": [
                ("female", "明日の集合は八時でしたよね。"),
                ("male", "はい。でも、電車の出発が九時半に変わりました。"),
                ("female", "それなら、駅には四十分前に集まればいいですね。"),
                ("male", "そうです。八時五十分に改札の前で会いましょう。"),
                ("female", "わかりました。切符は先に買っておきます。"),
            ],
            "options": [
                "<ruby>八時<rt>はちじ</rt></ruby>",
                "<ruby>八時半<rt>はちじはん</rt></ruby>",
                "<ruby>八時五十分<rt>はちじごじゅっぷん</rt></ruby>",
                "<ruby>九時<rt>くじ</rt></ruby>",
            ],
            "answer": 2,
            "explanation": "Kereta berangkat pukul 09.30 dan mereka harus berkumpul empat puluh menit sebelumnya, yaitu pukul 08.50.",
        },
        13: {
            "dialogue": [
                ("male", "この店のセールは土曜日までですか。"),
                ("female", "いいえ、金曜日までです。土曜日からは普通の値段に戻ります。"),
                ("male", "では、安く買うなら金曜日に行かなければなりませんね。"),
                ("female", "そうですね。木曜日でも、もちろん大丈夫ですよ。"),
            ],
            "options": [
                "<ruby>木曜日<rt>もくようび</rt></ruby>まで",
                "<ruby>金曜日<rt>きんようび</rt></ruby>まで",
                "<ruby>土曜日<rt>どようび</rt></ruby>まで",
                "<ruby>日曜日<rt>にちようび</rt></ruby>まで",
            ],
            "answer": 1,
            "explanation": "Diskon masih berlaku sampai Jumat. Mulai Sabtu, harga kembali normal. Kamis juga masih termasuk masa diskon.",
        },
        14: {
            "dialogue": [
                ("male", "駅までバスで行きますか。"),
                ("female", "今日は道路が混んでいるそうです。バスだと二十分ぐらいかかるかもしれません。"),
                ("male", "歩くと遠くないですか。"),
                ("female", "十五分ぐらいですから、今日は歩いて行きましょう。"),
            ],
            "options": [
                "バスで",
                "<ruby>電車<rt>でんしゃ</rt></ruby>で",
                "<ruby>歩<rt>ある</rt></ruby>いて",
                "タクシーで",
            ],
            "answer": 2,
            "explanation": "Bus diperkirakan membutuhkan sekitar dua puluh menit karena jalanan macet, sedangkan berjalan kaki hanya sekitar lima belas menit. Karena itu, mereka memilih berjalan.",
        },
        15: {
            "dialogue": [
                ("female", "田中さん、来週の会議は火曜日ではなく、水曜日になりました。"),
                ("male", "水曜日ですね。時間も変わりましたか。"),
                ("female", "いいえ、午後二時からで同じです。ただ、部屋は二〇三号室から三〇五号室に変わりました。"),
                ("male", "わかりました。水曜日の午後二時に三〇五号室ですね。"),
            ],
            "options": [
                "<ruby>火曜日<rt>かようび</rt></ruby>の<ruby>午後二時<rt>ごごにじ</rt></ruby>",
                "<ruby>水曜日<rt>すいようび</rt></ruby>の<ruby>午後二時<rt>ごごにじ</rt></ruby>",
                "<ruby>水曜日<rt>すいようび</rt></ruby>の<ruby>午前二時<rt>ごぜんにじ</rt></ruby>",
                "<ruby>木曜日<rt>もくようび</rt></ruby>の<ruby>午後二時<rt>ごごにじ</rt></ruby>",
            ],
            "answer": 1,
            "explanation": "Hari rapat berubah dari Selasa menjadi Rabu, sedangkan waktunya tetap pukul dua siang. Ruang rapat juga berubah menjadi 305.",
        },
    },
}


# Quick-response revisions. The three answer choices are spoken in the audio;
# item.options remains ["1", "2", "3"] for the existing UI.
PART4_PATCH = {
    "n5-set-1": {
        20: {
            "trigger": "「山」という漢字は何と読みますか。",
            "spokenOptions": ["うみです。", "やまです。", "かわです。"],
            "answer": 1,
            "explanation": "Pertanyaannya menyebutkan kanji 山. Bacaan yang benar adalah やま; うみ berarti laut dan かわ berarti sungai.",
        },
        21: {
            "trigger": "昼ごはんを食べたのは何時ですか。",
            "spokenOptions": ["十二時ごろです。", "学校で食べました。", "カレーを食べました。"],
            "answer": 0,
            "explanation": "Pertanyaan menanyakan waktu makan siang. 十二時ごろ menjawab waktu, sedangkan pilihan lain menyebutkan tempat dan jenis makanan.",
        },
        23: {
            "trigger": "すみません、窓を開けてくださいませんか。",
            "spokenOptions": ["窓は大きいです。", "すみません、今は寒いですから。", "はい、今開けます。"],
            "answer": 2,
            "explanation": "Pembicara meminta lawan bicara membuka jendela. Respons ketiga menerima permintaan dan menyatakan akan segera membukanya.",
        },
        24: {
            "trigger": "日曜日は何をしますか。",
            "spokenOptions": ["公園は広いです。", "友達と公園へ行きます。", "日曜日に帰りました。"],
            "answer": 1,
            "explanation": "Pertanyaan menanyakan kegiatan hari Minggu. Jawaban yang sesuai adalah pergi ke taman bersama teman.",
        },
    },
    "n5-set-2": {
        20: {
            "trigger": "昼ごはんを食べたのは何時ですか。",
            "spokenOptions": ["十二時ごろ食べました。", "まだ食べていません。", "カレーを食べました。"],
            "answer": 0,
            "explanation": "Pertanyaan menanyakan kapan makan siang dilakukan. 十二時ごろ menyebutkan waktunya; pilihan lain menyatakan belum makan dan jenis makanan.",
        },
        21: {
            "trigger": "図書館へ何をしに行きますか。",
            "spokenOptions": ["明日行きます。", "本を返しに行きます。", "友達と行きました。"],
            "answer": 1,
            "explanation": "Pertanyaan menanyakan tujuan pergi ke perpustakaan. 本を返しに行きます berarti pergi untuk mengembalikan buku.",
        },
        22: {
            "trigger": "駅までどのくらいかかりますか。",
            "spokenOptions": ["三時ごろ着きます。", "駅の近くにあります。", "十分ぐらいです。"],
            "answer": 2,
            "explanation": "Pertanyaan menanyakan lama perjalanan ke stasiun. Jawaban ketiga menyebutkan durasinya; pilihan lain menyebutkan waktu tiba dan lokasi.",
        },
        23: {
            "trigger": "コーヒーに砂糖を少し入れてもらえますか。",
            "spokenOptions": ["コーヒーは黒いです。", "はい、少し入れますね。", "昨日飲みました。"],
            "answer": 1,
            "explanation": "Ini adalah permintaan untuk menambahkan sedikit gula ke kopi. Respons yang tepat adalah menyatakan kesediaan melakukannya.",
        },
        24: {
            "trigger": "切符はどこで買えますか。",
            "spokenOptions": ["九時に買います。", "三枚あります。", "駅の窓口で買えます。"],
            "answer": 2,
            "explanation": "Pertanyaan menanyakan tempat membeli tiket. Jawaban ketiga menyebutkan loket stasiun sebagai tempat pembelian.",
        },
    },
    "n4-set-1": {
        21: {
            "trigger": "すみません、この近くに郵便局はありますか。",
            "spokenOptions": [
                "はい、あの信号を右に曲がるとあります。",
                "あの信号を左に曲がると銀行があります。",
                "郵便局は昨日利用しました。",
            ],
            "answer": 0,
            "explanation": "Pertanyaan menanyakan keberadaan kantor pos di sekitar tempat itu. Pilihan pertama memberikan lokasi kantor pos; pilihan lain tidak menjawab pertanyaan tersebut.",
        },
        22: {
            "trigger": "荷物を運ぶのを手伝ってくれて、ありがとうございます。",
            "spokenOptions": [
                "大丈夫です。重くありませんでした。",
                "いえいえ、どういたしまして。",
                "荷物は昨日届きました。",
            ],
            "answer": 1,
            "explanation": "Ungkapan tersebut merupakan ucapan terima kasih atas bantuan membawa barang. Respons alami untuk menerima ucapan terima kasih adalah いえいえ、どういたしまして.",
        },
        23: {
            "trigger": "明日の会議に出られなくなりました。田中さんに伝えてもらえますか。",
            "spokenOptions": [
                "会議の資料はもう届きました。",
                "明日は雨が降るそうです。",
                "はい、田中さんに伝えておきます。",
            ],
            "answer": 2,
            "explanation": "Pembicara meminta agar ketidakhadirannya disampaikan kepada Tanaka. Respons ketiga menerima permintaan tersebut dan menyatakan akan menyampaikannya.",
        },
        24: {
            "trigger": "このシャツ、少し大きいですね。もう少し小さいものはありますか。",
            "spokenOptions": [
                "はい、こちらの小さいサイズはいかがですか。",
                "このシャツは昨日入荷しました。",
                "お支払いは現金ですか。",
            ],
            "answer": 0,
            "explanation": "Pelanggan meminta ukuran yang lebih kecil. Pegawai menawarkan ukuran kecil yang tersedia.",
        },
        25: {
            "trigger": "すみません、ここに車を止めてもいいですか。",
            "spokenOptions": [
                "この駐車場は一時間二百円です。",
                "いいえ、ここは駐車できません。",
                "車を買い替えたいです。",
            ],
            "answer": 1,
            "explanation": "Pertanyaan meminta izin untuk memarkir mobil di tempat tersebut. Jawaban kedua dengan jelas menyatakan bahwa parkir tidak diperbolehkan di sana.",
        },
        26: {
            "trigger": "映画は何時に始まりますか。",
            "spokenOptions": [
                "映画館は駅の近くです。",
                "二時間ぐらいです。",
                "六時からです。",
            ],
            "answer": 2,
            "explanation": "Pertanyaan menanyakan waktu mulai film. 六時からです menyebutkan jam mulai; pilihan lain menyebutkan lokasi dan durasi.",
        },
        27: {
            "trigger": "「駅」という漢字は、何と読みますか。",
            "spokenOptions": [
                "駅へ行きます。",
                "「駅」は「えき」と読みます。",
                "駅を書いてください。",
            ],
            "answer": 1,
            "explanation": "Pertanyaan menyebutkan kanji 駅 dan meminta bacaannya. Bacaan yang benar adalah えき.",
        },
        28: {
            "trigger": "昼ごはんはいつ食べましたか。",
            "spokenOptions": [
                "さっき食べました。",
                "学校で食べました。",
                "カレーを食べました。",
            ],
            "answer": 0,
            "explanation": "Pertanyaan menanyakan kapan makan siang dilakukan. さっき menjelaskan waktunya, sedangkan pilihan lain menyebut tempat dan jenis makanan.",
        },
    },
    "n4-set-2": {
        21: {
            "trigger": "この書類はいつまでに出せばいいですか。",
            "spokenOptions": [
                "今日の五時までにお願いします。",
                "昨日出しました。",
                "会議は三時からです。",
            ],
            "answer": 0,
            "explanation": "Pertanyaan menanyakan batas waktu penyerahan dokumen. Jawaban pertama memberikan tenggat sampai pukul lima hari ini.",
        },
        22: {
            "trigger": "駅までどうやって行けばいいですか。",
            "spokenOptions": [
                "駅は八時に閉まります。",
                "この道をまっすぐ行ってください。",
                "切符を二枚買いました。",
            ],
            "answer": 1,
            "explanation": "Pertanyaan meminta petunjuk arah ke stasiun. Jawaban kedua memberikan arahan jalan.",
        },
        23: {
            "trigger": "すみません、もう少しゆっくり話していただけませんか。",
            "spokenOptions": [
                "もう少し大きな声で話します。",
                "すみません、もう一度言ってください。",
                "はい、少しゆっくり話します。",
            ],
            "answer": 2,
            "explanation": "Pembicara meminta lawan bicara berbicara lebih pelan, bukan lebih keras atau mengulang permintaan. Respons ketiga sesuai dengan permintaan tersebut.",
        },
        24: {
            "trigger": "土曜日は何をするつもりですか。",
            "spokenOptions": [
                "友達と映画を見るつもりです。",
                "昨日は雨が降りました。",
                "駅はあそこにあります。",
            ],
            "answer": 0,
            "explanation": "Pertanyaan menanyakan rencana hari Sabtu. Jawaban pertama menyebutkan rencana menonton film bersama teman.",
        },
        25: {
            "trigger": "このバスは駅の前に止まりますか。",
            "spokenOptions": [
                "駅で本を買いました。",
                "はい、駅の前に止まります。",
                "三時に始まります。",
            ],
            "answer": 1,
            "explanation": "Pertanyaan menanyakan apakah bus berhenti di depan stasiun. Jawaban kedua menjawab langsung bahwa bus berhenti di sana.",
        },
        26: {
            "trigger": "明日のパーティーは何時からですか。",
            "spokenOptions": [
                "はい、ぜひ行きたいです。",
                "昨日行きました。",
                "六時からです。",
            ],
            "answer": 2,
            "explanation": "Pertanyaan menanyakan waktu mulai pesta besok. 六時からです memberikan jam mulainya.",
        },
        27: {
            "trigger": "この書類をいつまでに出せばいいですか。",
            "spokenOptions": [
                "金曜日までにお願いします。",
                "金曜日から受付が始まります。",
                "金曜日に会議があります。",
            ],
            "answer": 0,
            "explanation": "Pertanyaan meminta tenggat pengumpulan dokumen. Jawaban pertama menyebutkan batas waktu sampai Jumat.",
        },
        28: {
            "trigger": "この仕事は、あとどのくらいで終わりそうですか。",
            "spokenOptions": [
                "昨日から始めました。",
                "あと十分ぐらいで終わります。",
                "机の上にあります。",
            ],
            "answer": 1,
            "explanation": "Pertanyaan menanyakan perkiraan waktu yang tersisa sampai pekerjaan selesai. Jawaban kedua menyatakan bahwa pekerjaan akan selesai dalam sekitar sepuluh menit.",
        },
    },
}

def map_speaker(role: str, style: str) -> str:
    if style == "localized":
        return "Wanita" if role == "female" else "Pria"
    return role


def find_dialogue_block(script: list, old_dialogue: list) -> int:
    old_texts = [x.get("jp", "") for x in old_dialogue]
    matches = []
    for start in range(0, len(script) - len(old_texts) + 1):
        if all(script[start + i].get("jp") == text for i, text in enumerate(old_texts)):
            matches.append(start)
    if len(matches) != 1:
        raise ValueError(
            f"Tidak menemukan tepat satu blok dialogue di audioScript; ditemukan {len(matches)}."
        )
    return matches[0]


def find_option_block(script: list) -> int:
    labels = ("一番。", "二番。", "三番。")
    matches = []
    for start in range(0, len(script) - 2):
        if all(
            isinstance(script[start + i].get("jp"), str)
            and script[start + i]["jp"].startswith(labels[i])
            for i in range(3)
        ):
            matches.append(start)
    if len(matches) != 1:
        raise ValueError(
            f"Tidak menemukan tepat satu blok tiga pilihan audio; ditemukan {len(matches)}."
        )
    return matches[0]


def make_plan(data: list) -> tuple[list, list]:
    levels = {x.get("level"): x for x in data if isinstance(x, dict)}
    n4 = levels.get("N4")
    n5 = levels.get("N5")
    if not n4 or not n5:
        raise ValueError("Level N4 dan N5 harus tersedia di root JSON.")

    set_maps = {
        "N4": {s.get("id"): s for s in n4.get("sets", [])},
        "N5": {s.get("id"): s for s in n5.get("sets", [])},
    }
    planned = []
    changes = []

    # N4 Part 2: replace dialogue, keep UI question shape, sync audioScript.
    for set_id, questions in PATCH.items():
        if set_id not in set_maps["N4"]:
            raise ValueError(f"Set {set_id} tidak ditemukan.")
        listening = set_maps["N4"][set_id].get("sections", {}).get("listening", [])
        if len(listening) < 15:
            raise ValueError(f"{set_id}: jumlah listening kurang dari 15.")

        for q_no, patch in questions.items():
            item = listening[q_no - 1]
            if item.get("listeningPart") != 2:
                raise ValueError(f"{set_id} Q{q_no:02d}: bukan Part 2.")
            if item.get("itemType") != "key-point-comprehension":
                raise ValueError(f"{set_id} Q{q_no:02d}: itemType tidak sesuai.")
            old_dialogue = item.get("dialogue") or []
            script = item.get("audioScript") or []
            if not old_dialogue or not script:
                raise ValueError(f"{set_id} Q{q_no:02d}: dialogue/audioScript kosong.")

            start = find_dialogue_block(script, old_dialogue)
            old_spoken_question = item.get("spokenQuestion")
            new_spoken_question = patch.get("spokenQuestion", old_spoken_question)
            if new_spoken_question != old_spoken_question and old_spoken_question:
                if not any(seg.get("jp") == old_spoken_question for seg in script):
                    raise ValueError(
                        f"{set_id} Q{q_no:02d}: spokenQuestion lama tidak ditemukan di audioScript."
                    )
            if len(patch["dialogue"]) < 3:
                raise ValueError(f"{set_id} Q{q_no:02d}: dialog baru terlalu pendek.")
            if len(patch["options"]) != 4:
                raise ValueError(f"{set_id} Q{q_no:02d}: harus memiliki empat pilihan.")
            if not (0 <= patch["answer"] < 4):
                raise ValueError(f"{set_id} Q{q_no:02d}: indeks jawaban tidak valid.")

            planned.append(("p2", set_id, q_no, item, patch, start, len(old_dialogue)))
            changes.append({
                "area": "Part 2",
                "set": set_id,
                "question": q_no,
                "old_turns": len(old_dialogue),
                "new_turns": len(patch["dialogue"]),
                "old_chars": sum(len(x.get("jp", "")) for x in old_dialogue),
                "new_chars": sum(len(x[1]) for x in patch["dialogue"]),
            })

    # Part 4: replace the spoken trigger and the three spoken answer choices.
    for set_id, questions in PART4_PATCH.items():
        level = "N5" if set_id.startswith("n5-") else "N4"
        if set_id not in set_maps[level]:
            raise ValueError(f"Set {set_id} tidak ditemukan pada level {level}.")
        listening = set_maps[level][set_id].get("sections", {}).get("listening", [])
        for q_no, patch in questions.items():
            item = listening[q_no - 1]
            if item.get("listeningPart") != 4:
                raise ValueError(f"{set_id} Q{q_no:02d}: bukan Part 4.")
            if item.get("itemType") != "quick-response":
                raise ValueError(f"{set_id} Q{q_no:02d}: itemType tidak sesuai.")
            if item.get("responseMode") != "audio-only-options":
                raise ValueError(f"{set_id} Q{q_no:02d}: responseMode bukan audio-only-options.")
            script = item.get("audioScript") or []
            old_options = item.get("spokenOptions") or []
            if len(old_options) != 3 or len(script) < 4:
                raise ValueError(f"{set_id} Q{q_no:02d}: spokenOptions/audioScript tidak lengkap.")
            option_start = find_option_block(script)
            trigger_index = option_start - 1
            if trigger_index < 0:
                raise ValueError(f"{set_id} Q{q_no:02d}: trigger audio tidak ditemukan.")
            if len(patch["spokenOptions"]) != 3:
                raise ValueError(f"{set_id} Q{q_no:02d}: harus memiliki tiga pilihan audio.")
            if not (0 <= patch["answer"] < 3):
                raise ValueError(f"{set_id} Q{q_no:02d}: indeks jawaban tidak valid.")

            planned.append(("p4", set_id, q_no, item, patch, option_start, trigger_index))
            changes.append({
                "area": "Part 4",
                "set": set_id,
                "question": q_no,
                "old_trigger": script[trigger_index].get("jp", ""),
                "new_trigger": patch["trigger"],
                "answer": patch["answer"] + 1,
            })

    return planned, changes


def apply_patch(planned: list) -> None:
    for entry in planned:
        kind, set_id, q_no, item, patch, start, extra = entry
        script = item["audioScript"]

        if kind == "p2":
            old_dialogue = copy.deepcopy(item["dialogue"])
            old_spoken_question = item.get("spokenQuestion")
            new_spoken_question = patch.get("spokenQuestion", old_spoken_question)
            old_len = extra

            localized = any(x.get("speaker") in ("Wanita", "Pria") for x in old_dialogue)
            style = "localized" if localized else "canonical"

            new_dialogue = []
            new_audio_lines = []
            for offset, (role, jp) in enumerate(patch["dialogue"]):
                new_dialogue.append({
                    "speaker": map_speaker(role, style),
                    "jp": jp,
                })
                if offset < old_len:
                    updated_segment = copy.deepcopy(script[start + offset])
                    updated_segment["speaker"] = role
                    updated_segment["jp"] = jp
                else:
                    updated_segment = {
                        "speaker": role,
                        "jp": jp,
                        "pauseAfterMs": 520,
                    }
                new_audio_lines.append(updated_segment)

            script[start:start + old_len] = new_audio_lines

            if new_spoken_question != old_spoken_question and old_spoken_question:
                for segment in script:
                    if segment.get("jp") == old_spoken_question:
                        segment["jp"] = new_spoken_question
                item["spokenQuestion"] = new_spoken_question
                if "question" in patch:
                    item["question"] = patch["question"]

            item["dialogue"] = new_dialogue
            item["options"] = patch["options"]
            item["answer"] = patch["answer"]
            item["explanation"] = patch["explanation"]

            new_texts = [x[1] for x in patch["dialogue"]]
            if not any(
                [segment.get("jp") for segment in script[i:i + len(new_texts)]] == new_texts
                for i in range(len(script) - len(new_texts) + 1)
            ):
                raise ValueError(f"{set_id} Q{q_no:02d}: audioScript Part 2 tidak cocok setelah patch.")

        elif kind == "p4":
            option_start = start
            trigger_index = extra
            script[trigger_index]["jp"] = patch["trigger"]
            labels = ("一番。", "二番。", "三番。")
            for i, spoken in enumerate(patch["spokenOptions"]):
                script[option_start + i]["jp"] = labels[i] + spoken
            item["spokenOptions"] = patch["spokenOptions"]
            item["answer"] = patch["answer"]
            item["explanation"] = patch["explanation"]

            if script[trigger_index].get("jp") != patch["trigger"]:
                raise ValueError(f"{set_id} Q{q_no:02d}: trigger audio Part 4 tidak tersinkron.")
            if [script[option_start + i].get("jp") for i in range(3)] != [
                labels[i] + patch["spokenOptions"][i] for i in range(3)
            ]:
                raise ValueError(f"{set_id} Q{q_no:02d}: pilihan audio Part 4 tidak tersinkron.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Terapkan perubahan; tanpa ini hanya dry-run.")
    args = parser.parse_args()

    if not DATA_PATH.is_file():
        print(f"File tidak ditemukan: {DATA_PATH}", file=sys.stderr)
        return 2

    raw = DATA_PATH.read_text(encoding="utf-8-sig")
    data = json.loads(raw)
    planned, changes = make_plan(data)

    p2_count = sum(x[0] == "p2" for x in planned)
    p4_count = sum(x[0] == "p4" for x in planned)
    print("JLPT LISTENING REVISION")
    print(f"Part 2 N4: {p2_count} soal")
    print(f"Part 4 N5/N4: {p4_count} soal")
    print("Total target:", len(planned))
    print("Mode:", "APPLY" if args.apply else "DRY-RUN")
    print("\nRincian:")
    for x in changes:
        if x["area"] == "Part 2":
            print(
                f"  [{x['area']}] {x['set']} Q{x['question']:02d}: "
                f"{x['old_turns']} -> {x['new_turns']} giliran; "
                f"{x['old_chars']} -> {x['new_chars']} karakter"
            )
        else:
            print(
                f"  [{x['area']}] {x['set']} Q{x['question']:02d}: "
                f"jawaban benar di opsi {x['answer']}"
            )

    if not args.apply:
        print("\nDry-run selesai. Tidak ada file yang diubah.")
        print("Jalankan dengan --apply untuk membuat backup dan menerapkan revisi.")
        return 0

    backup = DATA_PATH.with_name(
        f"jlpt.json.before-listening-p2-p4-revision-{datetime.now().strftime('%Y%m%d-%H%M%S')}.json"
    )
    backup.write_text(raw, encoding="utf-8")
    apply_patch(planned)
    DATA_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    verified = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    vlevels = {x.get("level"): x for x in verified}

    for set_id, questions in PATCH.items():
        vset = next(s for s in vlevels["N4"]["sets"] if s.get("id") == set_id)
        vlist = vset["sections"]["listening"]
        for q_no in questions:
            q = vlist[q_no - 1]
            assert q.get("listeningPart") == 2
            assert len(q.get("dialogue", [])) >= 3
            assert len(q.get("options", [])) == 4
            assert len(q.get("audioScript", [])) > 0
            assert [x.get("jp") for x in q.get("audioScript", []) if x.get("jp") in [d["jp"] for d in q["dialogue"]]]

    for set_id, questions in PART4_PATCH.items():
        level = "N5" if set_id.startswith("n5-") else "N4"
        vset = next(s for s in vlevels[level]["sets"] if s.get("id") == set_id)
        vlist = vset["sections"]["listening"]
        for q_no in questions:
            q = vlist[q_no - 1]
            assert q.get("listeningPart") == 4
            assert q.get("responseMode") == "audio-only-options"
            assert len(q.get("spokenOptions", [])) == 3
            assert 0 <= q.get("answer", -1) < 3
            assert len(q.get("audioScript", [])) >= 4

    print("\nPATCH BERHASIL.")
    print("Backup:", backup)
    print("Updated:", DATA_PATH)
    print("Audio belum diubah atau dibuat ulang. Rebuild manifest dan generate ulang audio setelah naskah final.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
