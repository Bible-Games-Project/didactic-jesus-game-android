const KEYS = "sidon tyre chorazin caesarea hermon ginosar capernaum bethsaida genesareth gergesa cana magdala tiberias galilee nazareth nain tabor samaria sychar jericho gerasa emmaus jerusalem bethany bethlehem hebron egypt deadsea israel".split(" ");
const NAMES = {
  es: "Sidón,Tiro,Corazín,Cesarea|de Filipo,Monte Hermón,Monte Ginosar,Cafarnaún,Betsaida,Genesaret,Gergesa,Caná,Magdala,Tiberíades,Mar de|Galilea,Nazaret,Naín,Monte Tabor,Samaria,Sicar,Jericó,Gerasa,Emaús,Jerusalén,Betania,Belén,Hebrón,Egipto,Mar|Muerto,ISRAEL",
  ca: "Sidó,Tir,Corazín,Cesarea|de Filip,Mont Hermon,Mont Ginosar,Cafarnaüm,Betsaida,Genesaret,Gergesa,Canà,Magdala,Tiberíades,Mar de|Galilea,Natzaret,Naín,Mont Tabor,Samaria,Sicar,Jericó,Gerasa,Emmaús,Jerusalem,Betània,Betlem,Hebron,Egipte,Mar|Mort,ISRAEL",
  fr: "Sidon,Tyr,Chorazin,Césarée|de Philippe,Mont Hermon,Mont Ginosar,Capharnaüm,Bethsaïde,Génésareth,Gergesa,Cana,Magdala,Tibériade,Mer de|Galilée,Nazareth,Naïn,Mont Thabor,Samarie,Sychar,Jéricho,Gérasa,Emmaüs,Jérusalem,Béthanie,Bethléem,Hébron,Égypte,Mer|Morte,ISRAËL",
  de: "Sidon,Tyrus,Chorazin,Cäsarea|Philippi,Berg Hermon,Berg Ginosar,Kafarnaum,Betsaida,Gennesaret,Gergesa,Kana,Magdala,Tiberias,See von|Galiläa,Nazaret,Naïn,Berg Tabor,Samarien,Sychar,Jericho,Gerasa,Emmaus,Jerusalem,Betanien,Betlehem,Hebron,Ägypten,Totes|Meer,ISRAEL",
  it: "Sidone,Tiro,Corazin,Cesarea|di Filippo,Monte Hermon,Monte Ginosar,Cafarnao,Betsaida,Genèsaret,Gergesa,Cana,Magdala,Tiberiade,Mare di|Galilea,Nazaret,Nain,Monte Tabor,Samaria,Sicar,Gerico,Gerasa,Emmaus,Gerusalemme,Betania,Betlemme,Ebron,Egitto,Mar|Morto,ISRAELE",
  "pt-BR": "Sidônia,Tiro,Corazim,Cesareia|de Filipe,Monte Hermom,Monte Ginosar,Cafarnaum,Betsaida,Genesaré,Gergesa,Caná,Magdala,Tiberíades,Mar da|Galileia,Nazaré,Naim,Monte Tabor,Samaria,Sicar,Jericó,Gerasa,Emaús,Jerusalém,Betânia,Belém,Hebron,Egito,Mar|Morto,ISRAEL",
  pl: "Sydon,Tyr,Korozain,Cezarea|Filipowa,Góra Hermon,Góra Ginosar,Kafarnaum,Betsaida,Genezaret,Gergesa,Kana,Magdala,Tyberiada,Jezioro|Galilejskie,Nazaret,Nain,Góra Tabor,Samaria,Sychar,Jerycho,Geraza,Emaus,Jerozolima,Betania,Betlejem,Hebron,Egipt,Morze|Martwe,IZRAEL",
  tr: "Sayda,Sur,Horazin,Filipus|Sezariyesi,Hermon Dağı,Ginosar Dağı,Kefarnahum,Beytsayda,Ginneseret,Gergesa,Kana,Mecdel,Taberiye,Celile|Gölü,Nasıra,Nain,Tabor Dağı,Samiriye,Sihar,Eriha,Gerasa,Emmaus,Yeruşalim,Beytanya,Beytlehem,Hevron,Mısır,Lut|Gölü,İSRAİL",
  ru: "Сидон,Тир,Хоразин,Кесария|Филиппова,Гора Ермон,Гора Гиносар,Капернаум,Вифсаида,Геннисарет,Гергеса,Кана,Магдала,Тивериада,Галилейское|море,Назарет,Наин,Гора Фавор,Самария,Сихарь,Иерихон,Гераса,Эммаус,Иерусалим,Вифания,Вифлеем,Хеврон,Египет,Мёртвое|море,ИЗРАИЛЬ",
  ja: "シドン,ティルス,コラジン,フィリポ・|カイサリア,ヘルモン山,ギノサル山,カファルナウム,ベトサイダ,ゲネサレト,ゲルゲサ,カナ,マグダラ,ティベリアス,ガリラヤ湖,ナザレ,ナイン,タボル山,サマリア,シカル,エリコ,ゲラサ,エマオ,エルサレム,ベタニア,ベツレヘム,ヘブロン,エジプト,死海,イスラエル",
  ko: "시돈,티로,코라진,카이사리아|필리피,헤르몬 산,기노사르 산,카파르나움,벳사이다,겐네사렛,게르게사,카나,막달라,티베리아스,갈릴래아|호수,나자렛,나인,타보르 산,사마리아,시카르,예리코,게라사,엠마오,예루살렘,베타니아,베들레헴,헤브론,이집트,사해,이스라엘",
  "zh-Hans": "漆冬,提洛,苛辣匝因,斐理伯的|凯撒勒雅,赫尔孟山,吉诺撒尔山,葛法翁,贝特赛达,革乃撒勒,革尔革撒,加纳,玛达拉,提庇黎雅,加里肋亚海,纳匝肋,纳因,大博尔山,撒玛黎雅,息哈尔,耶里哥,革拉撒,厄玛乌,耶路撒冷,伯达尼,白冷,赫贝龙,埃及,死海,以色列",
  ar: "صيدا,صور,كورزين,قيصرية|فيلبّس,جبل حرمون,جبل جنيسار,كفرناحوم,بيت صيدا,جنيسارت,جرجسة,قانا,مجدلة,طبرية,بحر الجليل,الناصرة,نايين,جبل طابور,السامرة,سوخار,أريحا,جرش,عمواس,أورشليم,بيت عنيا,بيت لحم,حبرون,مصر,البحر|الميت,إسرائيل",
};
const FONTS = { ru: ["Kurale", 400, 1.0], ja: ["Noto Serif JP", 700, 0.9], ko: ["Noto Serif KR", 700, 0.92], "zh-Hans": ["Noto Serif SC", 700, 0.9], ar: ["Amiri", 700, 1.12] };
const LATIN = ["Kurale", 400, 1.0];
