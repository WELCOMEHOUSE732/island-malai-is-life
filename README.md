# ISLAND MALAI IS LIFE · Story and Co-op Slice

एक नया, playable browser build. इस workspace में पहले से कोई HTML prototype नहीं मिला था, इसलिए अभी backup करने के लिए मूल file उपलब्ध नहीं थी.

## चलाएँ

Node.js 20 या नया संस्करण चाहिए। Project folder में `node server.js` चलाकर `http://localhost:4173` खोलें। Three.js और Google Fonts browser में CDN से लोड होते हैं; खेलने के लिए internet connection चाहिए.

## Controls

- **W A S D** या arrow keys: चलें; **Shift**: तेज़ चलें; **Space**: कूदें.
- Mouse drag: तीसरे व्यक्ति का camera घुमाएँ. **M** या ऊपर दाईं ओर **MAP · M** से द्वीपों का बड़ा नक्शा खोलें और बंद करें. Story पूरी होने के बाद skiff के पास **E** से फिर सवार होकर तीन दूर के छोटे द्वीपों तक जाएँ.
- Mobile पर बायाँ virtual joystick चलने के लिए, **JUMP** button कूदने के लिए; screen के दाहिने हिस्से पर drag से camera घुमाएँ.
- **E**: flare उठाएँ, camp में साथी को छुड़ाएँ, skiff पर चढ़ें और radio चलाएँ. नज़दीकी driftwood, shells और coconuts भी उठाएँ.
- **Q**: coconut water पीकर पानी भरें. **B**: 3 wood से shelter बनाएँ. **H**: 1 wood + 1 shell से spear बनाएँ. **F**: spear से शिकार/guard combat. **R**: herb से heal. **U**: outfit बदलें.\n- **I** backpack खोलता है. **X** axe बनाएँ; पास के पेड़ पर **G** तीन बार दबाकर लकड़ी लें. **T** fishing rod बनाएँ और किनारे पर **J** से मछली पकड़ें. **C** rifle/ammo बनाएँ, **V** fire करें. रात में **Z** सोकर सुबह करें.
- Mobile पर joystick और JUMP के साथ **INTERACT**, **DRINK**, **BUILD**, **SPEAR**, **HUNT**, **HEAL** और **OUTFIT** buttons इस्तेमाल करें. Boat चलाते वक्त joystick से दिशा चुनें.

## Story / Co-op

तूफ़ान के बाद दो साथी अलग-अलग किनारों पर जा गिरे हैं. खिलाड़ी emergency flare से signal भेजता है, जंगल पार करके far cove में अपने साथी को ढूँढ़ता है, अपने साथी को fictional camp guards से बचाता है, spear बनाकर उनका सामना करता है, फिर खुद skiff चलाकर दूसरी shore तक जाता है और radio से crew को signal करता है. Story progress और player movement room में साझा होते हैं.

- **Create co-op room** एक छह अक्षरों का code बनाता है. दोस्त उसी code से जुड़ सकता है.
- इस development build में friends को एक ही चल रहे server address पर पहुँचना होगा. Internet पर चलाने के लिए Node server को TLS वाले hosting provider पर deploy करके `wss://` चालू करना होगा. `localhost` public game link नहीं है.
- कमरे में अधिकतम 8 players हैं. Room code को game header के **COPY** button से share करें.

## इस build में

Procedural island terrain, sandy shoreline, animated shader ocean, palms और jungle, छोटी village, दूर स्थित दूसरा island और नाव से पहुँचने योग्य तीन आसपास के द्वीप, आपके भेजे portrait से बना playable survivor face और अलग साथी चेहरा, M से खुलने वाला archipelago chart, third-person explorer, camera controls, local clock के अनुसार दिन-रात, लगभग 30 मिनट के weather cycle, visible boat buoys, responsive mobile controls, co-op rooms, visible remote players, shared story progress, room chat, resource pickup, 25 उड़ते पक्षी, reef fish और 2 sharks, roaming land wildlife, spear crafting, hunting, camp guard combat, hand-steered skiff, health and herb healing, collision-safe house walls and mountain surfaces, hydration, shelter building और outfit color changes. Portrait crop हटाकर बाल, जबड़ा, आँखें, नाक और मूँछ के procedural 3D features वाला main character बनाया है. Story में पाँच chapters और finale हैं. World और character geometry game के साथ बनती है; बाहरी 3D मॉडल फ़ाइलों की जरूरत नहीं. Character, trees, wildlife, boat और terrain procedural stylized 3D हैं; photorealistic scanned assets, full animation capture, environmental sound, device QA और public hosting अभी शामिल नहीं हैं.

`npm install` की जरूरत नहीं है. `package.json` में project script `npm start` भी दिया है.




## Hosting package

`Dockerfile`, `.dockerignore` और `render.yaml` container deployment के लिए शामिल हैं. Server `PORT` environment variable पढ़ता है और `/healthz` पर health check देता है. Browser, HTTPS hosting पर उसी origin से `wss://` multiplayer connection खोलता है. Deploy के बाद site URL provider से मिलेगा; इस workspace से कोई public URL publish नहीं हुआ है.

Local development: `npm start` फिर `http://localhost:4173`. Hosting providers को `node server.js` चलाना है और WebSocket upgrade support देना है.