// Catálogo de KORE Camisetas.
//
// ESTE ARCHIVO LO ESCRIBE EL PANEL ADMIN (admin.html) AUTOMÁTICAMENTE:
// cada vez que publicás, borrás o cambiás el stock de una camiseta, el admin
// guarda este archivo en GitHub y Vercel actualiza la tienda en 1-2 minutos.
//
// Si lo editás a mano, respetá el formato JSON (claves entre comillas dobles,
// sin comas al final, sin comentarios dentro del array), si no el admin no
// lo va a poder leer.
//
// Campos de cada camiseta:
//   "id"          identificador único (p1, p2...). Lo pone el admin.
//   "name"        nombre que ve el cliente.
//   "price"       precio en pesos, sin puntos.
//   "images"      URLs de las fotos (Cloudinary). La primera es la principal.
//   "description" texto de la página de detalle (opcional).
//   "sizes"       talles CON STOCK. Vacío [] = se muestra "Agotado".
//   "badge"       etiqueta opcional: "Nuevo", "Más vendida", "Oferta".
//   "retro"       true = aparece en la pestaña "Retro" del catálogo (opcional).
const PRODUCTS = [
  {
    "id": "p1",
    "name": "Argentina Suplente Mundial 2006 - Messi",
    "price": 48000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872498/sqbuyxgyefikggxaaw9r.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872495/siejod1dkdsx6cr6akfx.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872496/r3wiucpc1dhqxpmakwcx.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872495/hy0cj511w68ylwfmcvuq.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872496/eoalswv9twyblo3r78iy.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872497/vg2d6pieor3idsimnexj.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872497/ebtwfcplyjpz9soel5wk.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796872494/xtm3xqbgmkxfjcpanv9s.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo",
    "retro": true
  },
  {
    "id": "p9",
    "name": "Argentina Titular Mundial 2006 - Messi",
    "price": 48000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873560/xu6x8s60pco1klzz3ooc.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873561/hkamdeep6iewuosbgucl.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873562/v4sbom1rvedveesstwzd.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873562/s8znfsjactrgvluqyrio.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo",
    "retro": true
  },
  {
    "id": "p5",
    "name": "Noruega Suplente 2026",
    "price": 48000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873244/meckjy3h1bebginhs4gf.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873244/rwpaqqmxm8fre28xgqtv.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873245/s7g9hox3llboq9gcyyz0.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873246/turgvxj6phohgckc5rws.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873246/vm2noa15affr3iopvydf.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873247/pnzvgn4sh9mwdralj6f2.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873248/ir4izbojaq6cbzxltwgw.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p4",
    "name": "Boca Titular 2026",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873154/hhp8um0owigwyevbffah.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873154/kbelydavjcymblohxyps.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873155/nk5yz13cy7y1tm0afalt.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873155/gnbg5qlggoigd6cson0h.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873156/id2un9mqeoehvgrnrka8.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873157/lrjukf02cjxfpqdnvv7b.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873158/d3vbszi4osenxsjeei46.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873158/vqmtafqlz59xzr0oexik.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873159/dkgxzc5z3jefivi9ckjd.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p2",
    "name": "Brasil Titular 2026",
    "price": 48000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873032/edfcibjwkgipqjdxucj2.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873032/b1alvvjz8rzm9kdp7p7z.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873033/bb12lneaqbka42l5pbea.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873034/tqzjyxxzroe7dmknguql.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873035/p1v0jkqszbfchr83whjd.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873035/ev26q8ly5nem4g0bau4i.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873036/pqmf1csyxk3dhirk65wh.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873036/r7ei21dch2szxa499l1w.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873037/sy7ts2w6ee0s67y4kk1q.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p3",
    "name": "Boca Aniversario 2001",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541291/av2uo1zfyrdwerfwvrrs.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873106/yxyycmljfdnchoclkj1w.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873107/fulsljkzms7rl5maptej.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873108/nv3kqekputmmqglxl0ti.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873108/k3psja1ajg03iz6nbkw7.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873109/t8y8hvhbn8n3ve9snonm.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873109/hhqaywzyvt0eziwekjll.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873110/kywgkilr3efyoh6tj3qj.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p6",
    "name": "River Plate Aniversario 125 Años",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873300/bjcnyv3micjz4yoos6eb.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873300/sh5g4pgg6d0kwb9n0wzr.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873301/gnsqrxnrtaxfghng1lrd.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873301/qvykibcyeztxyjgxs2lf.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873302/fgyo8tac1ahypyrs5cyt.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873303/tt1rtvyakee73krnbrrb.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p7",
    "name": "River Suplente 2026",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873366/sl6zab5loxtjleeevaus.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873366/uc8teoiy4d3ywu0lqkl2.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873367/wqfj2pva2ymiz75bqxoi.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873367/gptsb5fwqqv3jfivcrva.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873368/hfjtb6dq4gsylnriqphw.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873368/eqqk5sd5ivtfylt9yw1d.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873369/igwxw7ookzyzeceisdxh.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873369/yrmy90r049exiec8ep6v.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873370/zkqnxaowwp69szcrxtxk.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p8",
    "name": "River Titular 2026",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873461/rfgmr6gfro5vkoptn3qs.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873461/u2nl3zhdg6sh8a1yntp8.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873462/mooy8eejrjp3disul76d.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873462/yv5ybuz8xvtwdq1alxr5.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873463/d8dhj1ccddymhucoiwu8.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873463/hf04h7lxhsxu0g3deekn.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873464/orctohoh3okvk1ufm242.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873464/jcl1xkbqzqvtwziu9rab.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1796873465/wxrxegslnceqiinrukmf.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p10",
    "name": "Corinthians Suplente 2026/27",
    "price": 46000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540480/onch9qlzzgny1x94qej8.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540481/p2votary1aoss4k3nv15.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540482/mvpm7c7syjujy4j68a4b.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540483/udmtrpenlkuojrjhx2tl.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540484/lurxh6kynqxp0t6thq8z.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540484/kaxb1ose58srgwajbnjj.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540481/wvdaubxdzkieahgbzokk.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540485/za1wwtxj6bhgby9kpwk0.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p11",
    "name": "Inter Titular 2026/27",
    "price": 46000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540638/qcdky0iwgaqj682qgds3.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540638/ghsx72ok0ei6czsviyok.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540639/xvaldqpd25soj7hs2rwq.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540640/wv3vbjnxa2bumgwnnho1.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540640/dq7cwjrrjrtqj8twnbvk.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540641/azkfs0tdmfp4vkwgubax.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540643/sahptyzptoxpausastsm.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540644/owebzgo5sccjnqtkxci4.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p12",
    "name": "Napoli Titular 2026/27 - De Bruyne",
    "price": 46000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540813/cf5vs3igkpql4c1walkv.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540814/j9ddjlfdvh1cskicr4db.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540814/fmit1doxrhqfofhkmee8.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540815/d1g2vgjyclggxptmjgr8.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540816/lxdvzpzewixygrbymwnd.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540816/imswmxmuvkeszspoh5by.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540817/fdpo7uwroxi0xxrfvpq4.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540818/oxnw9ho1n9femrtubf6s.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540818/wq2pj9a6fl7iuuacljxt.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797540819/g4gm12rzdsbtitmchnuz.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p13",
    "name": "Boca Tercera Equipacion 1998/99",
    "price": 48000,
    "retro": true,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541603/wizlzlwwhbgv2lendhe6.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541603/vjgzl8mj60s375rz0plk.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541604/dkvx4wxrmpjia4opy1lv.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541605/dwmoar8fabviqvfqwpni.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541605/bpbuakvlulbrmyhgg76w.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541606/sczl9nlsdha9agnicw6h.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541606/lmw4la8fuag9rkshjy52.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541607/him9ywixlirefupxkeie.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541607/msebukqwqjcf71tzxjwv.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541608/ql1nzcnvrmuhbhfofp34.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p14",
    "name": "Boca Titular 1995/96",
    "price": 48000,
    "retro": true,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541779/txqcijybsytbwdypyfu4.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541779/njtqfmxibkydwjuuwvli.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541780/vlzb1nolvfilnftcp92r.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541781/yow6qjldxqrxetca0ujj.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541781/vazv8iesdzql1qwzu79o.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541782/m6yj5u4d2e0kfx6nfoer.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541783/xolahowpl15csuphez7q.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541783/utwtkwncnlun4lsueh4y.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541784/awtxrk9n9wgxdxrzxd1c.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541785/u87wwpl6eetasdlekfib.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541785/bsbnve6cngovbt4pqrpl.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p15",
    "name": "Atletico Madrid Tercera 2026/27",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541980/e8iuraid1waaheen7okw.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541981/czzaowa12t2dtincfqhj.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541982/r0acjpzln9saprcygfef.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541982/euhtyphguxewubfyhxdj.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541983/bxfyqvbxhitpovayspjb.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541984/mpt4ackfy3dehqtugxg3.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541984/udihp894avieaqmtw7ax.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541985/msgq1bf8gfvrm9jvb3ud.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541986/lksd58fxgsytil5xnm26.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541986/arm5et1kaosh14gdwfpn.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797541987/tbjmatpzzyn35fnljihq.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p16",
    "name": "Manchester City Titular 2026/27",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542140/fiobhsy0bmqefzddqhbj.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542142/fordhcvxoygee94a09i9.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542144/lfgvfi6pmahk06ox7pv9.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542146/msrieiaaojqptvwkeavt.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542149/qvzbexnnwedgyaxzwc0x.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542151/f9h3hsjftqgv5oemnx00.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542153/wgzzuxwveq7ytu79axit.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542156/zqgfemjrusfltt4dfq7b.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542158/zeatd4vbznu4tcxflfhc.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542160/ozr2syzykyix939zr5vn.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542162/j1xa27sxggimov4vdsmr.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p17",
    "name": "Liverpool Suplente 2026/27",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542500/urthlwoklamaob2asr4w.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542501/b4kgeiojgmdftcabwrdq.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542503/omtf3pmvrhd5wxarusl7.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542505/fovzwmlkvvnmwd2est0u.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p18",
    "name": "Real Madrid Tercera 2026/27",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542789/e9pdcvpckkwwj8vu8ymg.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542790/b5xz6fvm22rkm6xhcijy.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542790/igagjqlq20h1aerzc1to.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542791/ax7imxuyrnquyhxchgrk.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p19",
    "name": "Corinthians Titular 2026/27 - Depay",
    "price": 46000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542968/e92ubin1sxukr92oiawu.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542968/qmhntj13wjuyku4dle2t.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542969/mdamh7d0oyjnuoochs5l.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797542970/pqjm1xxcmtxpudcgige7.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p20",
    "name": "Bayern Munich Suplente 2026/27",
    "price": 45000,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543104/nvrfpzghmezaekngdwco.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543105/rzh4hisgqc8ezc4s4dke.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543105/rsbp9tv3apaqnqnm9fkl.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543106/hlg0gqseeyzjpyf7mm8k.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  },
  {
    "id": "p21",
    "name": "Inter Milan Retro 2010",
    "price": 48000,
    "retro": true,
    "images": [
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543247/tvpt0aqghvs3gbce5qur.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543249/yir7sxxqxkaivrvcbwsv.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543251/wxh1nrhdxygyo4hhevun.jpg",
      "https://res.cloudinary.com/pjk7xabw/image/upload/v1797543252/bqasuypmxmfvmoytruf2.jpg"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "Nuevo"
  }
];
