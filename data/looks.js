// what the real towers look like, from photos: [numbers of the building's parts, its walls, what is added]
// walls: mod = wall picture, col = colour of the glass (or of the stone with f 0), f = 1 all in one colour, 3 white 4 beige 5 dark 6 grey 7 bronze 8 pale stone 9 brown frames
const LOOK=[
// ---- KLCC
// Citibank: light blue glass with pale stripes, white stone foot with a blue band
[[11],{mod:'hb',col:'#86b6e6',f:3,fl:3.9},[['vol',-2.2,7.5,25,{mod:'panel',col:'#e6e5df',f:0,fl:5.8,bay:5,top:0,under:'#d6d4cc'}],['band',7.4,7.4,9,2.6,2.5,'#1d4fb4'],['posts',-1.4,7.5,8.5,.75,'#dedcd4'],['skin',183,190.6,{mod:'plain',col:'#dfe3e6'},.5],['sign','N','CITTIBANG',184.4,4.6,'#1d4fb4'],['sign','S','CITTIBANG',184.4,4.6,'#1d4fb4'],['sign','E','CITTIBANG',184.4,4.6,'#1d4fb4'],['sign','W','CITTIBANG',184.4,4.6,'#1d4fb4']]],
// InterContinental: dark blue glass, a step in the top, a white stone hall at the street
[[14],{mod:'gg',col:'#587ba6',f:1,fl:3.6,h:98,up:[[[.16,.12,.84,.88],98,114,{}]]},[['skin',0,13,{mod:'panel',col:'#ece8dd',f:0,fl:6.5,bay:5},.5],['band',13,13,9,1.1,1,'#f4f1e8'],['band',88,88,9,1,.5,'#8fa9c6']]],
// Four Seasons: dark blue-green glass, a deep dark line up the middle, an open crown
[[408],{mod:'vf',col:'#5d93a3',f:1,fl:3.8,bay:3.2},[['patch','N',.44,.56,30,342,{mod:'gg',col:'#2b3b45'},.12],['patch','S',.44,.56,30,342,{mod:'gg',col:'#2b3b45'},.12],['band',118,262,72,4.2,.25,'#2f424c'],['cage',-.1,342,352,4.5,.55,'#7fa6b0',2],['skin',0,30,{mod:'gg',col:'#78aab4',fl:5,bay:3},1.2],['band',30,30,9,1,1.6,'#3c5560'],['sign','N','FOUR MONSOONS',334,4.4,'#f4f1e4']]],
// Maxis: curved, with sun shades, and a top that goes down in steps
[[3,4,5,6,7,8],{mod:'hb',col:'#86bdb6',f:4,fl:3.9,bay:3.4},[['skin',82,99,{mod:'sq',col:'#dcc9a8',f:0,fl:4.2,bay:3.6},.45],['band',6,206,4,.35,.85,'#e6d6b6'],['cage',.6,212,227,5,.6,'#d8c6a4',3],['sign','W','Maksis',203,6,'#3f9a3a']]],
[[5],{},[['cage',.4,198,208,5,.5,'#d8c6a4',2],['band',102,192,8,.35,.7,'#e6d6b6']]],
[[8],{},[['band',6,154,8,.35,.7,'#e6d6b6']]],
// Ilham: dark glass between big white struts, with a sloping top
[[270,271,272,273,274,275,276,277,278,279,280],{skip:1,mod:'gg',col:'#4b5a68',f:1,fl:4.1,bay:3.2,h:232,P:[[846.1,-1332.8],[863.9,-1369.4],[877.4,-1367.2],[896.9,-1336.1],[882.4,-1304.9],[865.8,-1303.5]],nr:1},[['slant',0,232,274,236,'u',{mod:'gg',col:'#4b5a68',f:1,fl:4.1,bay:3.2,edge:'#e4e6e6'}],...['N','S','W','E'].map(q=>['brace',q,[[0,8],[1,64],[0,120],[1,176],[0,232]],3.4,.7,'#eceeed']),['ribs',400,3,.7,'#eceeed',0,238],['skin',0,8,{mod:'gg',col:'#93a7b2',fl:8,bay:3},.4]]],
// Petronas Tower 3: white shelves all the way up, a lower front part and a box on top
[[357],{mod:'hs',col:'#a8ced8',f:3,fl:4,h:165,up:[[[[0,0],[.62,0],[.62,1],[0,1]],165,252,{}],[[.12,.2,.5,.8],252,267,{mod:'gg',col:'#bcd9de',f:1}]]},[['skin',0,26,{mod:'panel',col:'#d9cbb4',f:0,fl:6.5,bay:5},.6],['band',26,26,9,1.2,1.3,'#e6dcc8'],['band',34,162,8,.4,.5,'#f4f4f0']]],
// So and Jewel: two dark glass towers with a bridge high between them
[[1063],{mod:'gg',col:'#5c6f80',f:1,fl:3.9},[['patch','E',.42,.58,20,345,{mod:'gg',col:'#2b343c'},.15],['patch','W',.42,.58,20,345,{mod:'gg',col:'#2b343c'},.15],['link',1064,168,178,11,{mod:'gg',col:'#4a5a68'}],['link',1064,104,112,9,{mod:'gg',col:'#4a5a68'}],['cage',-.1,345,353,6,.5,'#76899a',2],['skin',0,24,{mod:'vf',col:'#8fa3b0',f:3,fl:6,bay:5},.8]]],
[[1064],{mod:'gg',col:'#62758a',f:1,fl:3.9},[['patch','E',.42,.58,20,219,{mod:'gg',col:'#2b343c'},.15],['cage',-.1,219.6,227,6,.5,'#76899a',2],['skin',0,24,{mod:'vf',col:'#8fa3b0',f:3,fl:6,bay:5},.8]]],
// K Residence over Avenue K
[[309],{mod:'ba',col:'#e9e4d8',f:0,fl:3.4,bay:4},[['ribs',11,.9,.9,'#d6cfc0',0,203]]],
// Le Nouvel: two dark towers behind a net full of plants, and a black bridge
[[312],{mod:'lf',col:'#5c6a72',f:1,fl:3.6,bay:3.8},[['link',313,118,126,9,{mod:'gg',col:'#3a444c'}],['cage',-.2,200,205,5,.4,'#3a4249',1],['plants',.6,200,18,1.3]]],
[[313],{mod:'lf',col:'#5c6a72',f:1,fl:3.6,bay:3.8},[['cage',-.2,174.6,180,5,.4,'#3a4249',1],['plants',.6,174.6,18,1.3]]],
// Menara Atlan: a white frame round dark square windows, black top with the name
[[13],{mod:'gr',col:'#5d6a74',f:3,fl:4.1,bay:4.4},[['skin',80,88.5,{mod:'plain',col:'#22262b'},.4],['sign','N','MENARA ATLEN',82,4,'#ffffff'],['sign','W','MENARA ATLEN',82,4,'#ffffff']]],
// Wisma MCA: white frames round black glass
[[5132],{mod:'gr',col:'#4b545c',f:3,fl:3.9,bay:4},[['ribs',8,1,.9,'#f0efea',16,94]]],
// The Troika: thin grey concrete blades, blue-green glass, and bridges
...[[352,204],[105,177],[353,160]].map(([i,h])=>[[i],{mod:'vf',col:'#8fb6bf',f:6,fl:3.7},[['ribs',8.5,.8,1.7,'#a7a8a5',0,h+4]].concat(i===105?[['link',352,92,98,8,{mod:'gg',col:'#7d9aa4'}],['link',353,92,98,8,{mod:'gg',col:'#7d9aa4'}]]:[])]),
// Menara Binjai: green glass, a strip of gardens up the corner, a top that rises to a point
[[872,871,873],{mod:'vf',col:'#77b5a6',f:3,fl:4,bay:3.4},[['slant',0,138,141,158,'u',{mod:'gg',col:'#8fc4b6',f:1,edge:'#dfe7e4'}],['skin',0,13,{mod:'panel',col:'#f1f0eb',f:0,fl:6.5,bay:5},.5]]],
[[873],{},[...[0,1,2,3,4,5,6].map(q=>['plants',[.9,.0,1,.5],22+q*17,7,.9])]],
[[733],{mod:'gg',col:'#8fb0c4',f:1,fl:4},[['ribs',9,.7,.7,'#dfe3e4',0,236]]],
// Sky Suites: three green glass towers
...[710,707,711,709].map(i=>[[i],{mod:'hs',col:'#8fc4b0',f:3,fl:3.5,bay:3.8},[]]),
// Menara TA One: round blue glass, dark rings near the street, yellow light at night
[[176],{mod:'gg',col:'#74a6dc',f:1,fl:3.9},[['band',10,26,5,1.3,.8,'#38434f'],['band',138,148,5,.9,.6,'#eef1f2'],['band',150.5,150.5,9,.7,.9,'#ffd980',NIGHT],['cage',1.2,151,158,5,.45,'#b9c6d2',2],['sign','S','TAA',140,7,'#ffffff']]],
// One KL: grey concrete with balconies that jump from side to side
[[102],{mod:'st',col:'#bdbab3',f:0,fl:3.9,bay:6.4},[['ribs',13,1.1,1,'#a9a69f',0,157],['cage',0,155,161,13,.9,'#a9a69f',1]]],
// Menara Generali: one dark blue glass block on a pale tiled foot
[[106],{mod:'gg',col:'#4b688c',f:1,fl:3.9,bay:3},[['sign','S','GENERALIH',146,5,'#ffffff'],['sign','W','GENERALIH',146,5,'#ffffff']]],
// Equatorial Plaza: blue glass with upright lines of light
[[732],{mod:'vf',col:'#6a9ccc',f:1,fl:4,bay:3.6},[['glow',11,.35,'#dff6ff',30,229],['band',229,229,9,1.2,.7,'#eaf6ff',NIGHT],['skin',0,26,{mod:'panel',col:'#d9d3c6',f:0,fl:6.5,bay:5},.6],['sign','S','EQ',214,10,'#ffffff'],['sign','E','EQ',214,10,'#ffffff']]],
// Bank Islam: a pointed plan with white curved struts over the glass
[[1404],{mod:'gg',col:'#7fb2cf',f:1,fl:3.9},[['weave','SW',16,124,3,1.1,'#f3f4f2'],['band',13,13,9,2.6,.7,'#c8202c'],['band',15.6,15.6,9,1.2,.75,'#f6f5f1'],['sign','W','BANK IZLAM',117,5,'#c8202c']]],
[[1403],{mod:'gg',col:'#8fbad2',f:1,fl:3.9},[['band',137,137,9,1.2,.6,'#f3f4f2'],['cage',.5,138,146,6,.5,'#e9ecec',2]]],
// Menara Perak: blue-green glass coming to a point, bronze gate
[[101],{mod:'gg',col:'#74b0bd',f:1,fl:3.9},[['band',20,112,23,1,.5,'#dfe7e8'],['rim','S',.3,.7,0,14,1.6,2.2,'#9a7040'],['rim','N',.3,.7,0,14,1.6,2.2,'#9a7040']]],
// Grand Hyatt (Darussalam): golden bronze glass with slim fins, a dark belt and a raised top
[[398],{mod:'vf',col:'#b99a74',f:7,fl:4,bay:3.4},[['ribs',3.4,.28,.55,'#c9a878',12,174],['skin',88,97,{mod:'gg',col:'#3f3a36'},.2],['slant',0,174,176,189,'u',{mod:'vf',col:'#b99a74',f:7,edge:'#d8bf98'}],['skin',0,12,{mod:'gg',col:'#8f7f6c',fl:6},.5],['sign','N','Grand Hiyatt',165,5,'#fff3da']]],
// Wisma UOA Centre: white with small blue windows and a curved glass middle
[[23],{mod:'sq',col:'#e9ebf0',f:0,fl:3.9,bay:4.2},[['patch','N',.3,.7,8,52,{mod:'gg',col:'#7fa9d6'},.7],['patch','N',.34,.66,88,112,{mod:'gg',col:'#7fa9d6'},.7],['patch','S',.3,.7,8,52,{mod:'gg',col:'#7fa9d6'},.7],['patch','S',.34,.66,88,112,{mod:'gg',col:'#7fa9d6'},.7],['skin',0,8,{mod:'gg',col:'#79b9ac',fl:4},.9]]],
[[131],{mod:'gg',col:'#77aee2',f:1,fl:3.9},[['band',121,121,9,1.4,.5,'#dfeaf3'],['sign','S','UOE',112,7,'#ffffff'],['skin',0,18,{mod:'panel',col:'#dde0e0',f:0,fl:6,bay:5},.5]]],
// Permata Sapura: pale mirror glass
[[1433],{mod:'gg',col:'#bccfdd',f:1,fl:4.1,bay:3},[['patch','S',.47,.53,20,252,{mod:'gg',col:'#8fa6b8'},.1],['slant',[.0,0,1,1],252,254,266,'u',{mod:'gg',col:'#bccfdd',f:1,edge:'#eef2f4'}]]],
[[1434],{mod:'gg',col:'#aabfd0',f:1,fl:4.1,bay:3},[]],
[[1435],{mod:'gg',col:'#aabfd0',f:1,fl:4.1,bay:3},[]],
// Menara HLA: dark bronze curved glass and a flat disc on top
...[737,736,738,739,740,741].map(i=>[[i],{mod:'hb',col:'#8a6d54',f:5,fl:3.9},i===739?[['disc',.5,.5,120.5,15,1.6,'#c9b698'],['band',20,110,18,1,.5,'#6a5442']]:[]]),
// Impiana: white grid with green glass
[[1432],{mod:'gr',col:'#94c6b0',f:3,fl:3.6,bay:4},[['band',84,84,9,1.6,.6,'#f4f3ee'],['sign','S','IMPIAN',79,4.4,'#2f6d5c']]],
// ExxonMobil: brown-pink granite with bands of windows, stepping in at the top
[[9],{mod:'hb',col:'#b08a76',f:0,fl:3.9,bay:4,h:104,up:[[[.1,.08,.9,.92],104,116,{}],[[.22,.2,.78,.8],116,126,{}]]},[['skin',0,8,{mod:'granite',col:'#8f6f60',f:0,fl:8,bay:5},.4],['sign','N','EXXONMOBEL',97,4.6,'#c8202c'],['sign','S','EXXONMOBEL',97,4.6,'#c8202c']]],
// Naza and Felda: curved fronts of dark and of light glass
[[1436],{mod:'hb',col:'#566878',f:5,fl:4,bay:3.4},[['band',16,212,12,.6,.7,'#cdd3d6'],['cage',1,215,224,5,.5,'#c3cacd',2],['weave','NSEW',150,212,5,.8,'#dfe3e4'],['sign','N','MAZA',200,8,'#e9413a']]],
[[1442],{mod:'hb',col:'#566878',f:5,fl:4,bay:3.4},[['band',16,212,12,.6,.7,'#cdd3d6'],['cage',1,215,224,5,.5,'#c3cacd',2]]],
[[819],{mod:'gg',col:'#a5c9dc',f:1,fl:4,bay:3},[['band',12,198,6,.3,.4,'#eef2f3'],['cage',.8,200,207,5,.45,'#dfe6e9',2],['sign','N','VELDA',190,7,'#ffffff']]],
[[820],{mod:'gg',col:'#a5c9dc',f:1,fl:4,bay:3},[['band',12,198,6,.3,.4,'#eef2f3'],['cage',.8,200,207,5,.45,'#dfe6e9',2],['sign','S','VELDA',190,7,'#ffffff']]],
// The Binjai on the Park: sand-coloured stone frames
...[261,262].map(i=>[[i],{mod:'ba',col:'#dcc59e',f:0,fl:3.7,bay:4.6},[['ribs',9,1.5,1.5,'#d6bd93',0,i===261?160:156],['band',34,150,38,1.2,1.7,'#e3d0ad'],['cage',-.6,i===261?157.5:154,i===261?165:161,9,1.1,'#d6bd93',1]]]),
// Wisma Hong Leong: brown stone and dark glass
[[769],{mod:'hb',col:'#8f7058',f:0,fl:3.9,bay:4},[['ribs',9,1.1,.7,'#7c5f4b',0,71]]],
[[770],{mod:'hb',col:'#8f7058',f:0,fl:3.9,bay:4,h:73.5},[['ribs',9,1.1,.7,'#7c5f4b',0,74],['sign','S','HONG LENG BANK',67,4,'#f4f1e6']]],
// Marc: cream flats with glass corners and open frames on the roof
[[811,793,794,795,796,797,798,801,802,803,804,805,806,807,809,810,812,813,814,815,816,817],{mod:'ba',col:'#ece2cd',f:0,fl:3.4,bay:4},[['band',20,86,11,.5,.5,'#f6f0e2']]],
[[799],{mod:'ba',col:'#ece2cd',f:0,fl:3.4,bay:4},[['cage',.4,142,152,8,.9,'#ece2cd',1]]],
[[808],{mod:'ba',col:'#ece2cd',f:0,fl:3.4,bay:4},[['cage',.4,142,152,8,.9,'#ece2cd',1]]],
// The Ascott: white shelves of balconies, and round columns at the door
[[782],{mod:'ba',col:'#f3f1eb',f:0,fl:3.5,bay:4.4},[['band',14,128,7,.45,.9,'#fbfaf6'],['sign','S','ASSCOAT',123,4.2,'#2f4a6a']]],
[[779],{mod:'ba',col:'#f3f1eb',f:0,fl:3.5,bay:4.4},[['cage',.2,130,137,7,.8,'#f3f1eb',1]]],
[[780],{mod:'ba',col:'#f3f1eb',f:0,fl:3.5,bay:4.4},[['band',14,118,7,.45,.9,'#fbfaf6'],['posts',-.8,10,7,.85,'#efece4'],['band',10,10,9,1.3,1.2,'#f7f5ef']]],
// Etiqa Twins: bright blue glass behind white ribs, joined by a bridge
[[775],{mod:'gg',col:'#5f9ce6',f:1,fl:3.9},[['ribs',5.2,.9,1,'#f2f2ee',8,111],['link',776,58,64,7,{mod:'gg',col:'#6fa6e8'}],['band',6.8,6.8,9,1.2,1.3,'#f2f2ee'],['sign','S','ETIQE',101,5,'#ffc61a']]],
[[776],{mod:'gg',col:'#5f9ce6',f:1,fl:3.9},[['ribs',5.2,.9,1,'#f2f2ee',8,111],['band',6.8,6.8,9,1.2,1.3,'#f2f2ee']]],
// Menara Prestige: curved teal glass with white fins at the sides
[[1422],{mod:'gg',col:'#84c6c4',f:1,fl:4},[['ribs',4.5,.5,1.1,'#f2f3f0',10,170,'EW'],['band',166,166,9,1.4,.7,'#eef2f0'],['skin',0,16,{mod:'vf',col:'#9fc9c6',f:3,fl:5},.6]]],
// Vortex: round and dark, a bright ring every few floors
[[418],{mod:'hb',col:'#5b6872',f:6,fl:3.5,bay:3.6},[['band',14,230,10.5,.9,.9,'#b9bcbd'],['posts',-.5,11,6,.6,'#4a4f54'],['cage',1.5,235,242,5,.45,'#9aa0a4',2],['skin',0,11,{mod:'gg',col:'#8a979f',fl:5.5},-1.2]]],
// KL33: white shelves, one blue glass strip, a slanted steel roof
[[180],{mod:'hs',col:'#8fbbe0',f:3,fl:3.9},[['patch','S',.38,.62,8,95,{mod:'gg',col:'#5f9ad8'},.5],['patch','N',.38,.62,8,95,{mod:'gg',col:'#5f9ad8'},.5],['slant',[.05,.05,.95,.95],95,97,108,'u',{mod:'vf',col:'#a9b4bb',f:6,edge:'#e4e7e8'}]]],
// UBN Tower: white rounded bands with dark glass in the middle
[[1600],{mod:'hb',col:'#68747e',f:3,fl:3.9},[['band',8,136,7.8,.9,.5,'#f6f5f0']]],
[[1602],{mod:'hb',col:'#68747e',f:3,fl:3.9},[['band',8,136,7.8,.9,.5,'#f6f5f0'],['sign','N','OBN',131,5,'#1f4f8f']]],
[[1601],{mod:'gg',col:'#46525c',f:1,fl:3.9},[]],
...[1604,1605,1606].map(i=>[[i],{mod:'ba',col:'#f0eee7',f:0,fl:3.4},[]]),
// Hap Seng: a white one with square windows, a blue glass one
[[1655],{mod:'sq',col:'#efede7',f:0,fl:3.9,bay:4.2},[['sign','S','WAP SENG',72,4,'#c8202c']]],
[[934],{mod:'gg',col:'#70a8dc',f:1,fl:4},[['band',104,104,9,1.4,.6,'#e6edf1'],['ribs',14,.5,.6,'#dfe7ec',6,106]]],
// Holiday Inn Express: sand yellow with a dark glass front
[[185],{mod:'sq2',col:'#e6d3a0',f:0,fl:3.3,bay:4.4},[['patch','S',.34,.66,8,92,{mod:'gg',col:'#46525c'},.5],['sign','S','Holidey Inn Xpress',86,3.2,'#ffffff']]],
// KH Tower: white with green glass stripes
[[530],{mod:'vb',col:'#84bfa4',f:3,fl:3.8,bay:5},[['band',69,69,9,1.2,.5,'#f4f3ee']]],
// Wisma Genting: blue glass with dark upright lines
[[93],{mod:'vf',col:'#6299d6',f:5,fl:3.9,bay:4.4},[['sign','S','GENTENG',112,5,'#ffffff'],['sign','E','GENTENG',112,5,'#ffffff'],['skin',0,12,{mod:'panel',col:'#d8d2c4',f:0,fl:6,bay:5},.6]]],
// Kenanga: bands of green glass, pale foot, red board
[[94],{mod:'hb',col:'#8fbfab',f:8,fl:3.9},[['skin',0,12,{mod:'panel',col:'#e6dfd0',f:0,fl:6,bay:5},.5],['sign','S','KENANGAH',74,4.6,'#c8202c']]],
// Getah Asli: brown-dark glass with slim ribs
[[121],{mod:'vf',col:'#6f5c4a',f:9,fl:3.9,bay:3.6},[['ribs',3.6,.35,.6,'#8f6a50',6,87],['sign','N','GETAH ASLE',79,4.4,'#f4ead2']]],
// Banyan Tree: dark curved glass, fine bands, a deep line from top to bottom
[[675],{mod:'hs',col:'#5f6c76',f:6,fl:3.7},[['band',12,236,7.4,.35,.6,'#c0c4c6'],['cage',.5,240,247,5,.45,'#aab0b4',2],['plants',1.2,240,20,1.4]]],
// AmBank: blue glass with pale stone, stepping in, a spire
[[5243],{mod:'vb',col:'#8db6de',f:8,fl:3.9,bay:5,h:168,up:[[[.1,.1,.9,.9],168,192,{}],[[.24,.24,.76,.76],192,210,{}]]},[['ribs',60,4,1,'#d9d2c6',12,168],['mast',.5,.5,216,246,1],['sign','S','EmBank',160,5.5,'#c8202c'],['sign','N','EmBank',160,5.5,'#c8202c'],['band',100,100,9,1.4,.5,'#d9d2c6']]],
// Crown Regency: a tall white tower with small windows
[[5142],{mod:'sq2',col:'#f1efe9',f:0,fl:3.4,bay:4.2},[['band',107,107,9,1.4,.5,'#f8f6f0']]],
// The Oval: fine concrete grid
...[5275,5276].map(i=>[[i],{mod:'gr',col:'#8497a2',f:3,fl:3.6,bay:3.4},[['band',12,162,7.2,.5,.55,'#f0eee8'],['cage',.3,166,172,4,.5,'#e9e7e0',1]]]),
];
