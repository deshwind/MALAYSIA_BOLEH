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
// ---- Bukit Bintang
// JW Marriott: pale stone with one green window in every bay
[[61,446],{mod:'sq',col:'#79a896',f:8,fl:3.7,bay:4.2},[['band',118,118,9,1.8,.7,'#ddd6c6'],['cage',-.3,122,127,8,.9,'#ddd6c6',1],['sign','N','JW MARIOT',112,4.4,'#ffffff']]],
[[446],{},[['band',128.5,128.5,9,1.6,.6,'#ddd6c6']]],
// The Westin: a curved front of round bronze bays, a glass foot with stone wings
[[560],{mod:'rb',col:'#b39c84',f:0,fl:3.7,bay:4},[['band',34,34,9,1.2,1.4,'#b09a82'],['band',160,160,9,1.6,.5,'#b9a48c'],['skin',0,33,{mod:'gg',col:'#8fa3a6',fl:5.5,bay:3.4},.5]]],
[[558,559],{mod:'rb',col:'#b39c84',f:0,fl:3.7,bay:4},[['band',34,34,9,1.2,1.4,'#b09a82']]],
[[559],{},[['band',34,34,9,1.2,1.4,'#b09a82'],['sign','S','THE WESTERN',115,4.4,'#ffffff']]],
[[561],{mod:'panel',col:'#b39c84',f:0,fl:3.7,bay:4},[]],
// Menara Keck Seng: white strips and blue glass over a dark green stone foot, a pointed top
[[108],{mod:'vb',col:'#86aec6',f:3,fl:3.9,bay:5.4,up:[[[.14,.12,.86,.88],158,166,{}],[[.3,.28,.7,.72],166,173,{}]]},[['skin',0,56,{mod:'sq',col:'#59615d',f:0,fl:3.9,bay:3.8},.7],['band',55,55,9,1.8,1,'#454c49'],['skin',0,9,{mod:'granite',col:'#3c4340',f:0,fl:9,bay:5},1],['band',18,18,9,2.2,1.1,'#eeece6'],['patch','N',.42,.58,56,158,{mod:'gg',col:'#5f9cc4'},.5],['patch','S',.42,.58,56,158,{mod:'gg',col:'#5f9cc4'},.5]]],
// Dorsett: pink stone with a stepped cut and a dark strip of windows; the flats next to it are green glass and white
[[5137,62],{mod:'panel',col:'#cf9f97',f:0,fl:3.5,bay:4},[['patch','S',.1,.32,38,72,{mod:'hb',col:'#5f6f78',f:5},.3],['patch','N',.1,.32,38,72,{mod:'hb',col:'#5f6f78',f:5},.3],['patch','E',.4,.6,38,72,{mod:'hb',col:'#5f6f78',f:5},.3],['patch','W',.4,.6,38,72,{mod:'hb',col:'#5f6f78',f:5},.3]]],
[[422],{mod:'hs',col:'#7fc0b2',f:3,fl:3.5,bay:4.2},[['ribs',14,2.4,.8,'#eef0ec',0,166],['band',163,163,9,1.6,.9,'#f2f3ef'],['cage',.6,166,172,7,.6,'#eef0ec',1]]],
// Pavilion Suites: one dark blue glass tower with the name in lights all round the top
[[517],{mod:'gg',col:'#3a587c',f:1,fl:3.6,bay:3.2},[['skin',0,48,{mod:'gg',col:'#7fa9ae',fl:5,bay:3.4},.5],['band',48,48,9,1.6,.9,'#d9c08a',NIGHT],['skin',218,231,{mod:'plain',col:'#14181d'},.4],...['N','S','E','W'].map(q=>['sign',q,'PAVILLIAN',221,6.4,'#ffffff'])]],
// Pavilion Residences: two grey towers of balconies that step in at the top
...[[99,150],[100,154]].map(([i,h])=>[[i],{mod:'ba',col:'#a59e95',f:0,fl:3.5,bay:4.4,up:[[[.18,.16,.84,.86],h,h+14,{mod:'ba',col:'#a59e95',f:0,fl:3.5,bay:4.4}]]},[['ribs',13,1.4,.9,'#8d867e',0,h],['band',12,h-4,14,.6,.8,'#c3bdb4'],['cage',-5,h+14,h+19,7,.7,'#b5aea5',1]]]),
// Pavilion office tower: a white grid
[[69],{mod:'gr',col:'#8d9ba2',f:3,fl:3.8,bay:4.2},[['band',67,67,9,1.6,.5,'#f2f1ec']]],
// Grand Millennium: thin white ribs over black glass, a high white wall with a strip of glass
[[98],{mod:'vf',col:'#3b322c',f:3,fl:3.6,bay:7.6},[['skin',79,88.5,{mod:'plain',col:'#eceae4'},.6],['sign','N','GRAND MILLENIOM',81,5,'#a8743c'],['sign','E','GRAND MILLENIOM',81,5,'#a8743c'],['sign','S','GRAND MILLENIOM',81,5,'#a8743c']]],
[[461],{mod:'panel',col:'#eceae4',f:0,fl:3.6,bay:5,h:112},[['patch','N',.4,.6,20,110,{mod:'hb',col:'#4a5058',f:5},.3],['patch','E',.4,.6,20,110,{mod:'hb',col:'#4a5058',f:5},.3],['patch','S',.4,.6,20,110,{mod:'hb',col:'#4a5058',f:5},.3]]],
// the tower over Fahrenheit 88: stone ribs close together over dark windows
[[427],{mod:'vf',col:'#57504a',f:4,fl:3.4,bay:4.2},[['band',79.5,79.5,9,1.8,.6,'#d9cbb0']]],
// Menara AIA Sentral: blue glass between white stone piers, every strip a different height
...[[861,168],[862,144],[863,123],[864,103],[860,193]].map(([i,h])=>[[i],{mod:'gg',col:'#5c95d0',f:1,fl:3.9,bay:3.2},[['ribs',8.6,1.9,1.1,'#ecebe6',0,h+2],['skin',0,14,{mod:'gg',col:'#a8764e',fl:7,bay:3},.3],['band',h,h,9,1.6,.9,'#ecebe6']].concat(i===860?[['sign','W','AIE',183,6,'#d0203a']]:[])]),
// Central Plaza: a slim tower of red-brown stone, its narrow front crossed by grey steel
[[5164],{mod:'hb',col:'#a5594c',f:0,fl:3.9,bay:4},[['patch','W',.06,.94,16,112,{mod:'gg',col:'#3f464e'},.5],['brace','W',[[.04,20],[.96,36],[.04,52],[.96,68],[.04,84],[.96,100],[.04,112]],1.3,1.5,'#8d9196'],['brace','W',[[.96,20],[.04,36],[.96,52],[.04,68],[.96,84],[.04,100],[.96,112]],1.3,1.3,'#8d9196'],['rim','W',0,1,0,113,1.8,1.6,'#9a9da1'],['band',20,20,9,1.8,1.7,'#9a9da1']]],
// AmBank Group: a sand frame with a big dark screen in front
[[5148],{mod:'sq2',col:'#dccdb0',f:0,fl:3.8,bay:4},[['patch','N',.14,.86,48,98,{mod:'plain',col:'#1d1f24'},.5],['sign','N','Your Bank. EmBank.',84,4.4,'#ffb52e',.5],['sign','N','EmBank',62,7,'#e8402e',.5]]],
// Tribeca: white grid and glass over a tall foot of dark slats
[[572],{mod:'gr',col:'#86a29c',f:3,fl:3.6,bay:4},[['skin',5,40,{mod:'slat',col:'#63676a',f:0,fl:7,bay:4},.9],['skin',0,5,{mod:'gg',col:'#6f7d80',fl:5},.2],['band',40,40,9,1.2,1.1,'#d9dcda',NIGHT],['sign','W','TRIBEKA',24,3.6,'#ffffff',.8,null,1.35],['sign','N','TRIBEKA',24,3.6,'#ffffff',.2,null,1.35],['cage',.6,129.5,135,7,.6,'#dfe0dc',1]]],
// The Orion: white flats with balconies over a dark car park
[[360],{mod:'ba',col:'#f0eee8',f:0,fl:3.4,bay:4.2},[['skin',0,26,{mod:'slat',col:'#77777a',f:0,fl:5,bay:4},.8],['band',26,26,9,1.3,1,'#f4f2ec'],['cage',-1.5,161,167,8,.9,'#f0eee8',1]]],
// Melia: blue glass behind white lines
[[63,468,469,470,471,472,473,474,475],{mod:'gg',col:'#7c9fb8',f:1,fl:3.5,bay:3.4},[['band',20,90,10.5,.7,.5,'#eceeec'],['sign','S','MELIAH',85,4,'#ffffff']]],
[[468],{},[['band',20,90,10.5,.7,.5,'#eceeec'],['sign','S','MELIAH',86,3.6,'#2c4f9a']]],
// Plaza Berjaya flats: yellow and brown, arches at the top
[[632],{mod:'ba',col:'#e2b75f',f:0,fl:3.3,bay:4.2},[['ribs',8.4,1.5,1.3,'#9a5f35',0,60],['band',58,58,9,1.6,1.4,'#e8c478']]],
[[633],{mod:'ba',col:'#e2b75f',f:0,fl:3.3,bay:4.2},[['ribs',8.4,1.5,1.3,'#9a5f35',0,62]]],
// Menara EcoWorld: dark glass between two pale concrete walls, and a slanted open frame on top
[[1092],{mod:'gg',col:'#3f4c58',f:1,fl:3.9,bay:3.2},[['patch','N',0,1,0,157.5,{mod:'panel',col:'#d6d7d4',f:0,fl:4,bay:5},.5],['patch','S',0,1,0,157.5,{mod:'panel',col:'#d6d7d4',f:0,fl:4,bay:5},.5],['brace','E',[[.03,157],[.03,164],[.97,182],[.97,157]],2.6,.3,'#d6d7d4'],['brace','W',[[.97,157],[.97,164],[.03,182],[.03,157]],2.6,.3,'#d6d7d4'],['sign','E','EKOWORLD',149,5,'#ffffff'],['sign','W','EKOWORLD',149,5,'#ffffff']]],
// Mitsui flats and SWNK Houze: white frames round dark glass
[[1049],{mod:'ba',col:'#eff0ee',f:0,fl:3.4,bay:4},[['ribs',12,1.8,1.1,'#f4f4f1',0,160],['patch','N',.42,.58,10,157,{mod:'gg',col:'#3a4149'},.3],['patch','S',.42,.58,10,157,{mod:'gg',col:'#3a4149'},.3],['band',50,110,60,2,1.2,'#f4f4f1']]],
[[1070],{mod:'gr',col:'#626b73',f:3,fl:3.4,bay:3.4},[['ribs',14,1.4,.9,'#f4f4f1',16,111],['skin',0,16,{mod:'slat',col:'#a9c4bc',f:0,fl:5,bay:4},.9],['band',16,16,9,1,1,'#f4f4f1']]],
// Menara Worldwide: green glass in white frames. Menara Yayasan Tun Razak: pink stone with a round blue glass corner
[[477],{mod:'gr',col:'#86b8a8',f:3,fl:3.9,bay:5},[['ribs',10,1.2,1,'#eef0ee',0,95],['band',18,92,18.5,.8,.8,'#eef0ee'],['sign','S','WORLDWIDA',88,4,'#2f6d5c']]],
[[866],{mod:'sq2',col:'#d9b29b',f:0,fl:3.8,bay:4.2},[['patch','S',.34,.66,10,112,{mod:'gg',col:'#4f83b8'},.9],['band',112,112,9,1.6,.6,'#4f83b8']]],
// Parkroyal: pale stone with green glass strips and a dark top with the name
[[1313],{mod:'vb',col:'#7fb0ac',f:3,fl:3.4,bay:5},[['skin',77,85.6,{mod:'plain',col:'#4b4e55'},.5],['sign','N','PARKROYEL',79,4.4,'#f2f2f0'],['sign','E','PARKROYEL',79,4.4,'#f2f2f0'],['sign','W','PARKROYEL',79,4.4,'#f2f2f0']]],
// the white flats beside LaLaport, and the hotel next to EcoWorld that stands unfinished in bare concrete
[[5183],{mod:'vb',col:'#4d5257',f:3,fl:3.3,bay:4.6,h:108},[['band',108,108,9,1.5,.6,'#f4f4f1'],['ribs',17,2.6,.8,'#f4f4f1',11,108]]],
[[5184],{mod:'gr',col:'#5d6264',f:6,fl:3.6,bay:3.8},[['patch','N',.3,.5,20,62,{mod:'net',col:'#d6dad4',f:0},.3],['cage',-.3,77,80,5,.5,'#a9aaa6',1]]],
// 8 Conlay: two twisting towers that stand unfinished: glass below, bare floors above
...[[5257,231],[5258,244],[5259,150]].map(([i,h])=>[[i],{mod:'gr',col:'#565c60',f:6,fl:3.9,bay:4},[['skin',21,h*.62,{mod:'gg',col:'#86a5b8',f:1,fl:3.9,bay:3.4},.4]]]),
// Menara YTL: pale blue glass with white edges. Cosway Tower: white bands. The sand-coloured foot of AmBank
[[5181],{mod:'gg',col:'#a5c4d8',f:1,fl:3.9,bay:3.2},[['ribs',60,1,.7,'#f4f6f6',0,179],['band',179,179,9,1.5,.7,'#f4f6f6'],['band',60,140,40,1,.6,'#f4f6f6']]],
[[631],{mod:'hb',col:'#f0eee7',f:0,fl:3.9,bay:4},[['ribs',60,2.2,.7,'#f6f5f0',0,80],['band',79,79,9,1.8,.8,'#f6f5f0']]],
[[191],{mod:'panel',col:'#dccdb0',f:0,fl:4.4,bay:5},[]],
// the dark blue towers west of TRX
[[5261],{mod:'gg',col:'#3f5f86',f:1,fl:3.6,bay:3.2},[['band',215,215,9,1.5,.5,'#b9c6d2']]],
[[5264],{mod:'gg',col:'#3f5f86',f:1,fl:3.9,bay:3.2},[['band',118,118,9,1.5,.5,'#b9c6d2']]],
[[5263],{mod:'hs',col:'#54708f',f:3,fl:3.6,bay:3.6},[]],
// Times Square: red-brown stone towers, see looks3
// ---- Tun Razak Exchange
// Core Residence: three white towers of upright lines on a brown and white foot
...[[945,175],[947,175],[948,154]].map(([i,h])=>[[i],{mod:'vf',col:'#93a7b4',f:3,fl:3.5,bay:7},[['skin',0,24,{mod:'slat',col:'#8a6a56',f:0,fl:6,bay:4},.9],['band',24,24,9,1.6,1.2,'#f2f1ed'],['band',12,12,9,.7,1.2,'#f2f1ed'],['ribs',11,1.3,.9,'#f4f4f1',24,h],['cage',-.4,h,h+6,5,.6,'#eef0ee',1]]]),
// Exchange 106: deep blue glass, thin white lines near the corners at the top; the faceted crown is in looks3
[[405],{mod:'gg',col:'#20608c',f:1,fl:4.4,bay:3.1,h:388},[...['N','S','E','W'].flatMap(q=>[['patch',q,.115,.13,300,386,{mod:'plain',col:'#dfe8ee'},.4],['patch',q,.87,.885,300,386,{mod:'plain',col:'#dfe8ee'},.4]]),['band',386,386,9,2.2,.7,'#cfdae2']]],
// Affin Tower: blue glass, a pale strip with slits up each side, a dark open crown, a white frame that sticks out
[[4283],{mod:'gg',col:'#4b83b6',f:1,fl:3.9,bay:3.2},[['skin',212,233,{mod:'lf',col:'#3b4248',fl:7,bay:5},.5],...['N','S','E','W'].map(q=>['patch',q,.42,.58,8,212,{mod:'sq2',col:'#d9dcdc',f:0,fl:3.9,bay:3},.5]),['band',39,212,39,.35,.25,'#a9c0d2'],['rim','W',.05,.95,92,122,2.4,2.2,'#f1f2f0'],['rim','S',.05,.95,92,122,2.4,2.2,'#f1f2f0'],['cage',.2,233,240,4,.5,'#3b4248',2],['sign','W','AFIN',218,8,'#ffffff',.5,null,1.05],['sign','N','AFIN',218,8,'#ffffff',.5,null,1.05],['sign','S','AFIN',218,8,'#ffffff',.5,null,1.05]]],
// IQ tower: dark glass with black and white stripes, boxes pushed in and out
[[933],{mod:'hb',col:'#3c444c',f:5,fl:3.9,bay:3.6},[['skin',0,16,{mod:'gg',col:'#63737d',fl:7,bay:3.4},.3],['band',16,116,20,1.1,1.3,'#f1f1ee'],['patch','W',.08,.6,37,55,{mod:'vf',col:'#e9eae7',f:0,fl:3.9,bay:4},1.6],['patch','N',.4,.92,57,75,{mod:'vf',col:'#e9eae7',f:0,fl:3.9,bay:4},1.6],['patch','S',.1,.6,77,95,{mod:'vf',col:'#e9eae7',f:0,fl:3.9,bay:4},1.6],['patch','E',.4,.9,37,55,{mod:'vf',col:'#e9eae7',f:0,fl:3.9,bay:4},1.6]]],
// Prudential tower: teal glass behind close white fins that run past the roof, a strip of light under the top
[[5177],{mod:'hb',col:'#5f9a9c',f:3,fl:3.9,bay:3.4},[['ribs',2.7,.55,1.1,'#f0f1ef',18,132],['skin',112,116,{mod:'plain',col:'#3a2f56'},1.15],['band',116,116,9,.5,1.3,'#9a5cf0',NIGHT],['band',112,112,9,.5,1.3,'#5c8cf0',NIGHT]]],
// ---- KL Tower hill and Jalan Sultan Ismail
// The FACE: a white grid with blue glass, a foot of white diamonds
[[344],{mod:'gr',col:'#6f97b5',f:3,fl:3.5,bay:4.2},[['skin',15,30,{mod:'mfold',col:'#e9ebea',f:0,fl:7.5,bay:6},.8],['band',30,30,9,1.2,1,'#f4f4f2',NIGHT],['ribs',17,1.7,1,'#f4f4f2',30,231],['cage',.4,231.3,239,6,.6,'#f4f4f2',1],['sign','N','PLATINUMN',220,5,'#ffffff'],['sign','S','PLATINUMN',220,5,'#ffffff']]],
[[347],{mod:'gr',col:'#6f97b5',f:3,fl:3.5,bay:4.2},[['skin',15,30,{mod:'mfold',col:'#e9ebea',f:0,fl:7.5,bay:6},.8],['band',30,30,9,1.2,1,'#f4f4f2',NIGHT],['ribs',17,1.7,1,'#f4f4f2',30,189],['cage',.4,189,196,6,.6,'#f4f4f2',1]]],
// Two dark green-blue glass towers: Berjaya and the Ritz-Carlton Residences
[[565],{mod:'gg',col:'#3f6b70',f:1,fl:3.9,bay:3.2},[['ribs',14,.8,.7,'#9fb3b2',0,187],['band',187,187,9,1.6,.6,'#9fb3b2'],['sign','E','BERJALAN',178,5,'#ffffff']]],
[[566],{mod:'gg',col:'#3f6b70',f:1,fl:3.6,bay:3.4},[['band',20,180,20,.9,.7,'#9fb3b2'],['ribs',14,.8,.7,'#9fb3b2',0,187],['cage',.2,187,193,4,.6,'#9fb3b2',1]]],
// Renaissance: blue glass between wings of brown-pink stone that end lower, a round stone foot
[[654],{mod:'sq',col:'#b9958a',f:8,fl:3.5,bay:4},[['patch','N',.2,.42,18,122,{mod:'gg',col:'#4a7cae',f:1},1.4],['patch','N',.58,.8,18,122,{mod:'gg',col:'#4a7cae',f:1},1.4],['patch','S',.22,.44,18,122,{mod:'gg',col:'#4a7cae',f:1},1.4],['patch','S',.56,.78,18,122,{mod:'gg',col:'#4a7cae',f:1},1.4],['band',16,16,9,2,1.8,'#cdb3a6'],['skin',0,15,{mod:'panel',col:'#c8ada0',f:0,fl:7,bay:4},.6],['cage',-2,126,132,7,1,'#b9958a',1],['sign','N','RENAISANS',118,4,'#ffffff',.5,null,1.95],['sign','S','RENAISANS',118,4,'#ffffff',.5,null,1.95]]],
// Sunway Tower: a round front of teal glass next to a white grid
[[1050],{mod:'gg',col:'#3f9a9a',f:1,fl:3.8,bay:2.6},[['band',7.6,99,7.6,.5,.35,'#e9eeec'],['skin',93,99,{mod:'plain',col:'#e9eeec'},.5],['disc',.5,.5,99,7,4,'#dfe5e4'],['sign','S','SUNWEY',94,3.6,'#d83a2c',.5,null,0.95]]],
[[1053,1052,1054],{mod:'gr',col:'#7fa9ad',f:3,fl:3.8,bay:3.6},[['ribs',9,1.4,.8,'#f2f3f0',0,99]]],
// Menara Haw Par: pale grey stone with long bands of small dark windows, stepping in at the top
[[177],{mod:'hs',col:'#8d9499',f:6,fl:3.8,bay:3.2,up:[[[.14,.14,.86,.86],130,138,{}]]},[['ribs',21,2.4,.7,'#bcbdb9',0,130],['band',130,130,9,1.4,.5,'#c8c9c5']]],
// Concorde Hotel: brown brick ends and white balconies
[[567],{mod:'ba',col:'#eeece6',f:0,fl:3.3,bay:4.2},[['patch','N',0,1,0,96,{mod:'plain',col:'#8a5a45'},.5],['patch','S',0,1,0,96,{mod:'plain',col:'#8a5a45'},.5],['band',93,93,9,2.4,.7,'#8a5a45'],['sign','E','KONKORD',88,4.4,'#ffffff',.5,null,1.25]]],
[[568],{mod:'sq2',col:'#a8795f',f:0,fl:3.5,bay:4.2},[]],
// Menara Multi-Purpose: grey concrete, a close grid of little windows, a double slot up the middle, a blue strip at the foot
[[2127],{mod:'sq2',col:'#b4b4af',f:0,fl:3.9,bay:3.4,up:[[[.12,.12,.88,.88],199,207,{}],[[.3,.3,.7,.7],207,213,{}]]},[...['N','S','E','W'].flatMap(q=>[['patch',q,.4,.47,24,190,{mod:'gg',col:'#39424a',f:1},.1],['patch',q,.53,.6,24,190,{mod:'gg',col:'#39424a',f:1},.1]]),['band',18,18,9,3,1,'#2c3f8c'],['ribs',50,3,1.1,'#bebeb9',0,199],['sign','E','ALIANS BANK',18.6,2,'#ffffff',.5,null,1.45]]],
// CapSquare Tower: grey-blue glass behind thin white shelves, dark blue glass round the corner
[[2122],{mod:'gg',col:'#3f658c',f:1,fl:3.9,bay:3.2},[...['N','S'].map(q=>['patch',q,0,1,24,198,{mod:'hs',col:'#8fa6b6',f:3,fl:3.9,bay:3.2},.8]),['rim','N',0,1,24,198,1,1,'#eef0ee'],['rim','S',0,1,24,198,1,1,'#eef0ee'],['band',198,198,9,1.6,.9,'#eef0ee']]],
// The CapSquare Residences: white with dark window strips and a stepped crown
[[2463,2464],{mod:'vb',col:'#56636c',f:3,fl:3.4,bay:4.6},[['band',98,98,9,1.6,.8,'#f4f4f1'],['cage',-.6,98,104,5,.8,'#f0f0ec',1]]],
[[2465],{mod:'vb',col:'#56636c',f:3,fl:3.4,bay:4.6,up:[[[.14,.14,.86,.86],112,122,{}],[[.28,.28,.72,.72],122,130,{}],[[.4,.4,.6,.6],130,137,{}]]},[['ribs',13,1.8,1,'#f4f4f1',0,112],['band',112,112,9,1.6,.9,'#f4f4f1'],['mast',.5,.5,137,146,.5]]],
// 6 CapSquare: brown-grey stone frames with dark glass, two towers
[[2466,2467,2468,2469,2470,2471,2472],{mod:'vb',col:'#3f4449',f:7,fl:3.4,bay:4.6},[]],
[[2470],{},[['ribs',10,1.8,.9,'#8d7f72',0,112],['cage',.2,112,118,5,.9,'#8d7f72',1]]],
// Menara AIA: a white frame with a dark middle, open at the top
[[2114,2113],{mod:'hs',col:'#8d99a0',f:3,fl:3.9,bay:3.4},[]],
[[2113],{},[...['N','S','E','W'].map(q=>['patch',q,.32,.68,10,102,{mod:'gg',col:'#39485a',f:1},.3]),['band',106,106,9,1,.5,'#f2f2ee'],['cage',.1,113.9,119,9,1.4,'#e6e7e3',1],['sign','S','A I E',107.5,4.6,'#4a5258',.5,null,0.95],['sign','W','A I E',107.5,4.6,'#4a5258',.5,null,0.95]]],
// Menara UOB: grey-brown glass with white lines on the corners and a dark blue top
[[2251],{mod:'gg',col:'#8d8a80',f:1,fl:3.9,bay:3},[['ribs',60,.9,.7,'#f0efea',0,113],['skin',105,113.8,{mod:'plain',col:'#1d2f66'},.5],['sign','E','YOB',106.5,5.6,'#ffffff',.5,null,1.05],['sign','S','YOB',106.5,5.6,'#ffffff',.5,null,1.05],['skin',0,8,{mod:'granite',col:'#6d675e',f:0,fl:8,bay:5},.4]]],
// Maju Tower and Menara TH Perdana: round towers of white panels with rows of small windows
[[2301,2299,2300],{mod:'sq2',col:'#eef0f0',f:0,fl:3.8,bay:3.2},[['band',52,52,9,2.6,.3,'#4a5560'],['band',104,104,9,1.4,.5,'#f4f5f4']]],
[[3130],{mod:'sq2',col:'#eef0f0',f:0,fl:3.9,bay:3.2,h:126},[['band',126,126,9,1.5,.35,'#f6f7f7']]],[[3132],{mod:'sq2',col:'#eef0f0',f:0,fl:3.9,bay:3.2,h:112},[['band',112,112,9,1.5,.35,'#f6f7f7']]],[[3131],{mod:'sq2',col:'#eef0f0',f:0,fl:3.9,bay:3.2,h:134},[]],[[3133],{mod:'sq2',col:'#eef0f0',f:0,fl:3.9,bay:3.2,h:131},[]],
// Wisma Bumi Raya: beige bands. Menara SME Bank: dark green-blue glass between tall beige walls
[[2111],{mod:'hb',col:'#d8c7a6',f:0,fl:3.9,bay:3.8},[['band',95,95,9,1.6,.5,'#e2d3b4']]],
[[2320],{mod:'gg',col:'#3f7377',f:1,fl:3.8,bay:3.2},[['patch','E',0,1,0,75,{mod:'plain',col:'#dccfae'},.5],['patch','W',0,1,0,75,{mod:'plain',col:'#dccfae'},.5],['ribs',14,2.6,.9,'#dccfae',0,77]]],
[[2321],{mod:'gg',col:'#3f7377',f:1,fl:3.8,bay:3.2},[['patch','E',0,1,0,90,{mod:'plain',col:'#dccfae'},.5],['patch','W',0,1,0,90,{mod:'plain',col:'#dccfae'},.5],['ribs',14,2.6,.9,'#dccfae',0,92],['sign','S','ESEMI BANK',84,3.6,'#3a5a9a',.5,null,1.4]]],
// Semua House: a black tower with orange slats at the foot
[[1996],{mod:'hb',col:'#33373b',f:5,fl:3.6,bay:3.6},[['band',87,87,9,1.6,.5,'#4a4e52']]],
[[1995],{mod:'slat',col:'#d98a45',f:0,fl:4.2,bay:4},[['band',29,29,9,1.4,1,'#33373b'],['sign','E','SEMUE HOUSE',23,4,'#ffffff',.5,null,1.45]]],
// OCBC: teal glass turrets and brown stone. Plaza City One: beige twins with dark strips
[[2262],{mod:'gg',col:'#4b9c98',f:1,fl:3.8,bay:2.4},[['band',88,88,9,1,1,'#8a6350'],['disc',.5,.5,98.8,8.2,3.2,'#8a6350'],['skin',84,98.8,{mod:'sq',col:'#94705c',f:0,fl:4.2,bay:3},.5]]],
[[1998,1999,2000,2001,2002,2003,2004,2005,2006,2007],{mod:'vb',col:'#6f6a60',f:4,fl:3.8,bay:4.6},[]],
// Menara Safuan: green glass between white towers with small windows
[[187],{mod:'gg',col:'#3f9c86',f:1,fl:3.8,bay:2.6},[['band',7.6,98,7.6,.5,.35,'#dfeae6'],['sign','S','SAFUEN',93,3.6,'#ffffff',.5,null,0.95]]],
[[584,585,586,587],{mod:'sq2',col:'#f0f1ee',f:0,fl:3.8,bay:3.4},[]],
// Menara Olympia: brown stone with bright blue glass and a round top
[[5231],{mod:'gr',col:'#5f9ad0',f:7,fl:3.9,bay:4},[...['N','S','E','W'].map(q=>['patch',q,.3,.7,18,126,{mod:'gg',col:'#4f8fd0',f:1},1]),['disc',.5,.5,132.5,9,6.5,'#8c96a0'],['disc',.5,.5,139,6,4,'#a9b2ba'],['mast',.5,.5,143,156,.6]]],
[[2489],{mod:'sq',col:'#9c6b55',f:0,fl:4.4,bay:4.6},[]],
// Ming Annexe: beige concrete bands. KSK: white with small windows
[[2641],{mod:'hb',col:'#d9cdb4',f:0,fl:3.9,bay:4},[]],
[[2607],{mod:'sq',col:'#f1efe8',f:0,fl:3.7,bay:3.8},[['band',45,45,9,1.6,.9,'#f6f4ee'],['sign','E','GSK',41,3,'#c8202c',.5,null,0.95]]],
// ---- Chinatown, Merdeka Square and the west side
// Wisma Tun Sambanthan: dark glass with round corners beside two grey stone wings
[[2681],{mod:'gg',col:'#34424e',f:1,fl:3.9,bay:2.8},[['band',14,146,14.6,.7,.5,'#8d9397'],['band',146,146,9,2,.7,'#a9adae']]],
[[2675,2686],{mod:'sq2',col:'#a9a8a3',f:0,fl:3.9,bay:3.4},[]],
// Menara Takaful: pale stone walls, dark green glass strips, a round crown like a dish
[[2194],{mod:'vb',col:'#3f5f5a',f:3,fl:3.9,bay:8},[['ribs',20,4,.9,'#d9d6cc',0,101],['disc',.5,.34,99,8,5,'#cfccc2'],['disc',.5,.34,104,13,3.4,'#dedbd1'],['mast',.5,.34,107.4,118,.4]]],
// Bank Negara: grey-brown concrete with deep square windows
[[3174,3173,3168,3176,3175,3177,3178,3179],{mod:'sq2',col:'#b7ab98',f:0,fl:3.9,bay:3},[]],
// City Hall: a white slab with long dark slots from foot to roof
[[5229],{mod:'vb',col:'#4f5960',f:3,fl:3.9,bay:5.4},[['band',106,106,9,2,.9,'#f1f0eb'],['ribs',11,2.2,1,'#f4f3ee',20,106],['cage',-1.4,108,113,6,.8,'#f1f0eb',1]]],
[[2280,2247],{mod:'hb',col:'#e9e7df',f:0,fl:3.9,bay:3.8},[]],
[[2248],{mod:'gg',col:'#4f86bd',f:1,fl:3.9,bay:3.2},[['ribs',12,1.6,.8,'#e9ebea',0,92]]],
// Wisma Lee Rubber: eight white sides with green glass up the middle of each
[[3105],{mod:'sq2',col:'#e9e9e3',f:0,fl:3.8,bay:3.2},[...['N','S','E','W'].map(q=>['patch',q,.24,.76,12,110,{mod:'gg',col:'#4f9a7c',f:1},.6]),['band',113,113,9,1.8,.7,'#f1f1ec']]],
// Cahaya Suria: a yellow round tower of window bands
[[3330,3329],{mod:'hb',col:'#dcc587',f:0,fl:3.7,bay:3.4},[]],
[[3330],{},[['band',73,73,9,1.6,.6,'#e6d196'],['disc',.5,.5,74,6,4,'#dcc587']]],
// SOGO: grey-brown ribbed panels with the big red name, blue glass lines
[[2009],{mod:'panel',col:'#a89f97',f:0,fl:6,bay:5},[['band',8,24,8,.5,.45,'#7fa3c4'],['band',5,5,9,1,2.4,'#d98aa4'],['sign','W','Zogo',14,7,'#d0243a'],['sign','N','Zogo',14,7,'#d0243a']]],
// Pertama and Campbell: dark ribbed towers with red checks, a grey louvred box
[[5207],{mod:'vf',col:'#3a4046',f:0,fl:3.6,bay:4},[['patch','E',.0,1,10,102,{mod:'sq2',col:'#c8503c',f:0,fl:3.6,bay:3.4},.5],['patch','W',.0,1,10,102,{mod:'sq2',col:'#c8503c',f:0,fl:3.6,bay:3.4},.5]]],
[[2011],{mod:'louvre',col:'#c9ccca',f:0,fl:5,bay:5},[['sign','E','CAMPBELL',7,2.6,'#26282c']]],
[[2010],{mod:'slat',col:'#a4a7a6',f:0,fl:5,bay:5},[]],
// Kota Raya: sand-yellow stone with long shelves
[[2017],{mod:'hb',col:'#d9b874',f:0,fl:5,bay:5},[['band',5,15,5,.8,.8,'#e6cb90'],['sign','W','Kota Laya',10.6,3,'#3a5a9a',.5,null,1.3]]],
// Wisma Pahlawan: white bands on a cut-corner tower
[[5221],{mod:'hb',col:'#efeee8',f:0,fl:3.9,bay:4},[['band',57,57,9,1.6,.6,'#f6f5f0']]],
// Wisma Koperasi: a white tower with a blue glass corner. Haniffa: blue and white
[[2592],{mod:'hb',col:'#edebe4',f:0,fl:3.8,bay:4},[['patch','S',.2,.8,8,34,{mod:'gg',col:'#3f7fc4',f:1},.9]]],
[[2128],{mod:'hb',col:'#4f6fa8',f:0,fl:3.8,bay:4},[['sign','E','WANIFFA',20,3,'#ffffff']]],
// Oriental Building: pale stone ribs in a curve. Lee Rubber: cream with narrow windows
[[2199],{mod:'vb',col:'#555b60',f:8,fl:3.9,bay:4.4},[['band',21.5,21.5,9,1.6,.9,'#cfc8ba']]],
// Jakel Mall: a white round wall with the name
[[2126],{},[['skin',0,30,{mod:'plain',col:'#eceae4'},1],['band',10,26,8,.7,1.4,'#c9ccce'],['sign','S','JAKAL MALL',19,5,'#26282c',.5,null,1.9],['sign','W','JAKAL MALL',19,5,'#26282c',.5,null,1.9]]],
];
