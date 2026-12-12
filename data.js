/* NeighbourPlate concept demo: sample data. All makers, dishes and customers are made up. */
const CUISINES = [
  {id:'all', name:'All', e:'🍽️'},
  {id:'punjabi', name:'Punjabi', e:'🫓'},
  {id:'indian', name:'Indian', e:'🍛'},
  {id:'srilankan', name:'Sri Lankan', e:'🥥'},
  {id:'caribbean', name:'Caribbean', e:'🌶️'},
  {id:'bakery', name:'Bakery', e:'🥖'},
];
const TYPES = ['Meals', 'Snacks & sweets', 'Baked goods', 'Pantry'];
const TYPE_E = {'Meals':'🍛', 'Snacks & sweets':'🍬', 'Baked goods':'🥐', 'Pantry':'🫙'};

const MAKERS = [
  {id:'m1', name:'Pind Rasoi', area:'Brampton', cuisine:'punjabi', kitchen:'Inspected kitchen', rating:4.9, e:'🫓', bio:'Village-style Punjabi cooking. Saag and makki di roti all winter.', comp:{cert:'Valid to 2029', health:'Inspected Nov 2026', ins:'Active'}},
  {id:'m2', name:'Kaur Sweets', area:'Malton', cuisine:'punjabi', kitchen:'Home kitchen', rating:4.8, e:'🍬', bio:'Pinni, ladoo and achar from a family recipe book.', comp:{cert:'Valid to 2028', health:'Notified Oct 2026', ins:'Active'}},
  {id:'m3', name:'Spice Route Tiffins', area:'Markham', cuisine:'indian', kitchen:'Inspected kitchen', rating:4.7, e:'🍚', bio:'Biryani trays and North Indian curries for the whole family.', comp:{cert:'Valid to 2029', health:'Inspected Sep 2026', ins:'Active'}},
  {id:'m4', name:'Chai & Co', area:'Mississauga', cuisine:'indian', kitchen:'Home kitchen', rating:4.8, e:'☕', bio:'Masala chai blends and tea-time snacks.', comp:{cert:'Valid to 2027', health:'Notified Aug 2026', ins:'Missing'}},
  {id:'m5', name:"Amma's Kitchen", area:'Scarborough', cuisine:'srilankan', kitchen:'Inspected kitchen', rating:4.9, e:'🥥', bio:'Sri Lankan rice and curry, kottu and hoppers, cooked the way Amma taught us.', comp:{cert:'Valid to 2029', health:'Inspected Nov 2026', ins:'Active'}},
  {id:'m6', name:'Colombo Bites', area:'Scarborough', cuisine:'srilankan', kitchen:'Home kitchen', rating:4.8, e:'🍰', bio:'Love cake, kokis and milk toffee, like New Year at home.', comp:{cert:'Valid to 2028', health:'Notified Oct 2026', ins:'Active'}},
  {id:'m7', name:'Island Pot', area:'Weston', cuisine:'caribbean', kitchen:'Inspected kitchen', rating:4.7, e:'🌶️', bio:'Jerk, curry chicken and patties.', comp:{cert:'Valid to 2028', health:'Inspected Oct 2026', ins:'Active'}},
  {id:'m8', name:'Auntie Bev', area:'Parkdale', cuisine:'caribbean', kitchen:'Home kitchen', rating:4.9, e:'🍞', bio:'Bahamian and Caribbean bakes and pepper sauce.', comp:{cert:'Valid to 2028', health:'Notified Sep 2026', ins:'Active'}},
  {id:'m9', name:'Crumb & Co', area:'Leslieville', cuisine:'bakery', kitchen:'Home kitchen', rating:4.6, e:'🥖', bio:'Small-batch sourdough and cookies.', comp:{cert:'Valid to 2027', health:'Notified Jul 2026', ins:'Active'}},
];

/* [id, maker, name, type, price, emoji, flags (v = veg, h = halal), spice 0-3, left, sold, description, allergens] */
const RAW_ITEMS = [
  ['i1','m1','Butter chicken + 2 naan','Meals',24,'🍗','h',1,12,86,'Creamy tomato butter chicken, slow-cooked, with 2 tandoori-style naan.','Dairy, tree nuts, wheat'],
  ['i2','m1','Sarson da saag & makki di roti','Meals',20,'🥬','vh',1,10,54,'Winter classic: mustard greens finished with white butter, with 3 corn rotis.','Dairy'],
  ['i3','m1','Chole bhature (2 plates)','Meals',18,'🫓','vh',2,14,71,'Spiced chickpea curry with 4 fluffy bhature and pickled onions.','Wheat, dairy'],
  ['i4','m1','Rajma chawal','Meals',15,'🍛','vh',1,15,40,'Kidney bean curry with basmati rice. Punjabi comfort food.','Dairy'],
  ['i5','m1','Amritsari fish (8 pcs)','Meals',22,'🐟','h',2,8,33,'Gram-flour battered fried fish with mint chutney.','Fish'],
  ['i6','m2','Pinni (12 pcs)','Snacks & sweets',15,'🟤','v',0,20,62,'Punjabi winter sweet: whole-wheat flour, ghee, almonds and jaggery.','Wheat, dairy, tree nuts'],
  ['i7','m2','Besan ladoo (12 pcs)','Snacks & sweets',14,'🟠','v',0,25,58,'Slow-roasted gram flour, ghee and cardamom.','Dairy'],
  ['i8','m2','Mango achar (500 g)','Pantry',10,'🥭','v',3,30,47,'Punjabi raw mango pickle in mustard oil.','Mustard'],
  ['i9','m2','Mathri (20 pcs)','Snacks & sweets',9,'🍘','v',0,30,29,'Flaky, crunchy savoury crackers. Perfect with chai.','Wheat, dairy'],
  ['i10','m3','Chicken dum biryani tray (serves 4)','Meals',38,'🍚','h',2,6,92,'Layered Hyderabadi-style biryani with raita.','Dairy'],
  ['i11','m3','Paneer tikka masala + jeera rice','Meals',21,'🧀','vh',2,10,44,'Charred paneer in a rich masala gravy, with cumin rice.','Dairy, tree nuts'],
  ['i12','m3','Vegetable samosas (6)','Snacks & sweets',10,'🥟','vh',1,20,81,'Potato and pea samosas with tamarind chutney.','Wheat'],
  ['i13','m3','Dal makhani + 2 naan','Meals',16,'🍲','vh',1,12,37,'Black lentils simmered overnight with butter and cream.','Dairy, wheat'],
  ['i14','m4','Masala chai mix (200 g)','Pantry',11,'☕','vh',0,40,66,'Assam tea with cardamom, ginger, clove and cinnamon.','None listed'],
  ['i15','m4','Nankhatai cookies (12)','Baked goods',10,'🍪','v',0,24,39,'Melt-in-your-mouth cardamom shortbread.','Wheat, dairy'],
  ['i16','m4','Murukku (300 g)','Snacks & sweets',9,'🌀','vh',1,30,35,'Crunchy rice-flour spirals with cumin and sesame.','Sesame'],
  ['i17','m5','Chicken kottu roti','Meals',17,'🍳','h',2,15,98,'Chopped godamba roti stir-fried with chicken curry, egg and vegetables.','Wheat, egg'],
  ['i18','m5','Lamprais','Meals',22,'🍃','',2,10,64,'Rice, mixed meat curry, frikkadels, blachan and egg, baked in banana leaf.','Egg, fish, wheat'],
  ['i19','m5','String hoppers (20) + chicken curry','Meals',18,'🍜','h',2,12,51,'Steamed rice-flour hoppers with chicken curry and pol sambol.','Coconut'],
  ['i20','m5','Fish ambul thiyal + rice','Meals',19,'🐟','h',3,8,28,'Sour, peppery tuna curry from the south coast.','Fish'],
  ['i21','m5','Egg hoppers (4) + lunu miris','Meals',14,'🥚','v',2,10,46,'Crispy bowl-shaped hoppers with a soft egg, and chili onion sambol.','Egg, coconut'],
  ['i22','m6','Love cake','Baked goods',26,'🍰','v',0,8,42,'Rich semolina and cashew cake with rose water and spices.','Wheat, egg, dairy, tree nuts'],
  ['i23','m6','Kokis (30 pcs)','Snacks & sweets',10,'🌸','vh',0,20,37,'Crispy rice-flour and coconut-milk cookies, a New Year favourite.','Coconut'],
  ['i24','m6','Milk toffee (20 pcs)','Snacks & sweets',10,'🍬','v',0,25,30,'Condensed milk and cashew fudge squares.','Dairy, tree nuts'],
  ['i25','m6','Roasted curry powder (200 g)','Pantry',9,'🌶️','vh',3,30,26,'Dark roasted Sri Lankan blend for meat and fish curries.','None listed'],
  ['i26','m7','Curry chicken & rice (2 portions)','Meals',22,'🍛','',2,8,57,'Caribbean curry chicken with potato, and white rice.','None listed'],
  ['i27','m7','Jerk chicken with rice & peas','Meals',24,'🍗','',3,10,60,'Smoky jerk chicken, rice and peas, and slaw.','None listed'],
  ['i28','m7','Beef patties (6)','Snacks & sweets',18,'🥟','',2,10,49,'Flaky golden patties with spiced beef.','Wheat'],
  ['i29','m8','Coconut sweet bread','Baked goods',9,'🥥','v',0,12,38,'Soft, sweet loaf packed with grated coconut.','Wheat, coconut, dairy'],
  ['i30','m8','Rum cake (no cream)','Baked goods',28,'🧁','v',0,7,22,'Moist rum-soaked cake. A holiday must.','Wheat, egg, dairy'],
  ['i31','m8','Scotch bonnet pepper sauce','Pantry',12,'🫙','vh',3,30,41,'Bright, fiery pepper sauce in small batches.','Mustard'],
  ['i32','m9','Sourdough loaf','Baked goods',10,'🥖','vh',0,20,55,'Naturally leavened, 24-hour fermented country loaf.','Wheat'],
  ['i33','m9','Brown butter cookies (12)','Baked goods',16,'🍪','v',0,15,48,'Chewy cookies with brown butter and dark chocolate.','Wheat, egg, dairy'],
  ['i34','m9','Banana bread','Baked goods',12,'🍌','v',0,12,31,'Moist banana loaf with a crackly top.','Wheat, egg, dairy'],
];
const ITEMS = RAW_ITEMS.map(([id,maker,n,type,p,e,f,spice,left,sold,desc,all]) => ({
  id, maker, cuisine: MAKERS.find(m => m.id === maker).cuisine, n, type, p, e,
  veg: f.includes('v'), halal: f.includes('h'), spice, left, sold, desc, all,
}));

/* Seed orders: [number, customer, maker, [[item, qty]...], pickup|delivery, status, hours ago] */
const RAW_ORDERS = [
  [1041,'Priya S.','m5',[['i17',2],['i21',1]],'pickup','Completed',70],
  [1042,'Harpreet K.','m1',[['i1',1],['i3',1]],'delivery','Completed',60],
  [1043,'Nimal P.','m5',[['i18',2]],'pickup','Confirmed',20],
  [1044,'Tanya R.','m7',[['i27',1],['i28',1]],'delivery','Ready',14],
  [1045,'Jason M.','m3',[['i10',1]],'pickup','Confirmed',10],
  [1046,'Kavya N.','m6',[['i22',1],['i23',1]],'pickup','Placed',5],
  [1047,'Harpreet K.','m2',[['i6',1],['i8',1]],'pickup','Placed',3],
  [1048,'You (demo buyer)','m1',[['i2',1]],'pickup','Ready',26],
  [1049,'Dinesh W.','m5',[['i19',1],['i17',1]],'delivery','Placed',1],
];

const SEED_APPS = [
  {id:'a1', name:'Jaffna Kitchen', area:'Scarborough', cuisine:'srilankan', kitchen:'Inspected kitchen', sample:'Jaffna crab curry, pittu, vadai', cert:true, health:true, ins:true, status:'pending'},
  {id:'a2', name:'Desi Dabba', area:'Brampton', cuisine:'punjabi', kitchen:'Home kitchen', sample:'Butter chicken, dal, rice meals', cert:true, health:false, ins:false, status:'pending'},
  {id:'a3', name:'Sweet Mango Bakes', area:'Etobicoke', cuisine:'bakery', kitchen:'Home kitchen', sample:'Mango loaf, coconut cookies', cert:true, health:true, ins:true, status:'pending'},
];
