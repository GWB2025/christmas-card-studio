# Christmas Card Studio

[Open the Winter Post workbench](https://gwb2025.github.io/christmas-card-studio/)

Design a Christmas card front for a pen plotter. Choose from 17 designs, including Parcels under the tree, Toybox express and **Two snowmen, two carrots**. Edit two lines of stroke lettering and choose a pen for each of the four colour roles. Choose **Three pens · red, green & blue** for a three-pen plot, or **Classic Christmas** to add gold. Matching colours share a single pen pass.

Choose a **Cracker** entry under **Inside right → Message suggestions** to set both the joke and its illustration. The seven designs are **The knitting tree**, **Two deer**, **A mince spy**, **Lost in the Sahara**, **Stick with me**, **An abdominal snowman** and **Sandy Claws**. You can also start with the illustration in the design library, then choose **Use matching joke inside** to replace the greeting. The recipient and handwritten note stay in place. Choosing a different front on its own leaves the greeting unchanged.

Under **Inside right → Message suggestions**, the Santa and Rudolph jokes select a matching front. **Santa · I’m using it!** pairs with **Santa’s carrot request**, where Rudolph has his eye on the snowman’s nose. The other four select **Santa and Rudolph** with a sleigh full of presents. You can choose a different illustration afterwards under **Card front → Design library**.

For orange carrot noses, choose the **Carrot orange Christmas** palette. Both noses use the Trim pen. To add a joke, open **Inside right → Message suggestions** and pick a **Snowmen** entry. **A peckish rabbit** and **The rabbit’s Christmas card** add a rabbit to the front. With **Two snowmen, two carrots**, **Have you asked the dog?** shows a dog carrying off one snowman’s twig arm. Both animals use the Detail pen. Choosing a different greeting updates the illustration.

The card starts at 148 mm wide × 146 mm high, the measured folded size of the Craft UK stock. For another blank, adjust the folded width and height under **Card & pen settings**. The preview pen width represents the physical pen. The SVG contains only stroked paths with rounded joins. Each pen has a named Inkscape layer. Separate pass files have the same origin and page dimensions as the complete card. Preview guides do not export.

## Plot with SVG Plotter

1. Secure the blank front-up on the carrier, with the fold on the left. Align the top-left corner with the drawing origin. Check pen lift with the stock in place.
2. Choose **Export SVG → Card front · all pens**. Load the file in SVG Plotter, select a custom page matching the folded width and height and choose **Keep original size and position**, with zero rotation.
3. Use the stroke colours for pen changes. For manual runs, download the individual pen passes. Keep the card, placement and origin fixed through the last pass. Proof on scrap first.

The browser remembers the last card on this device. The static site uses no account, remote fonts or build step. All artwork is generated locally. The two Hershey lettering alphabets are credited in [FONT-NOTICE.txt](FONT-NOTICE.txt).

## Development

Serve the repository root with any static server, for example `python3 -m http.server 8000`. Open `http://localhost:8000/`. Run the geometry and export tests with `node --test tests/*.mjs`. GitHub Pages serves the root of the main branch.

## Inside left artwork

Under **Inside left → Design**, choose the 95 × 50 mm **Christmas train ticket** to personalise the passengers and ticket inspector, the **Christmas route map** to name three stops, or the **Unwrapping parcel** for a trail of hearts towards the greeting. The built-in designs use the card’s pen palette. Adjust **Artwork size** to reduce the design on the panel.

Choose **Child’s drawing keepsake** to import a vector drawing and add a handwritten caption beneath it. The ticket inspector and keepsake caption can use the same handwriting as the inside note, or any font in the library. Switching designs keeps your imported drawing available.

Choose **Imported SVG → Import SVG artwork…** to open a local vector drawing. The studio centres the drawing on the folded panel, keeps its proportions and allows an 8 mm margin at full size. Adjust **Artwork size** for more white space. The preview and exported pen paths use the original solid stroke colours. Shapes with only a fill are outlined in that colour. The browser remembers the imported file. Use the same button to replace it or choose **Remove artwork** to clear the panel.

Paths, basic shapes, groups, transforms and local clones are supported. Convert lettering to paths and flatten effects before import. Bitmap images require vector tracing first. Path normalisation uses [path-data-polyfill](https://github.com/jarek-foksa/path-data-polyfill) under its [MIT licence](vendor/PATH_DATA_LICENSE.txt).

Export the left panel separately. With the open card inside-up and the crease on the right of the artwork, align its outer top-left corner with the drawing origin.

## Inside greetings and handwriting

Open **Inside right** and enter an optional **To line** at the upper left, or use the “To Mummy and Daddy,” example. It follows the handwritten note’s font and size by default. **Recipient font** lets you choose a different hand. Choose a greeting suggestion or write your own, then add a personal note underneath. All three fields accept new lines. Text wraps within the panel, with a size adjustment for longer messages. The greeting uses the accent pen. The recipient and note use the detail pen. Under **Sign-off icon**, choose **Handprint** or **Thumbprint** to add a small drawing beside the note using the same pen. With an empty note, the print sits centrally below the greeting. Choose **None** to remove it.

**Studio script** is a built-in single-line hand. Under **Font library → Import font files…**, select one or more local TrueType (TTF), OpenType (OTF) or single-line SVG fonts. Imported fonts appear in the font menus for the front, inside and back. To import and apply a font in one step, choose **Import a font…** from the relevant lettering menu. **Choose installed font…** is available in browsers that offer local font access. Ordinary desktop fonts plot their contours. A single-line SVG handwriting font plots the original pen strokes. The app keeps imported fonts in this browser’s IndexedDB and stores the text in its local draft. Font parsing uses [opentype.js](https://github.com/opentypejs/opentype.js) under the [MIT licence](vendor/OPENTYPE_LICENSE.txt).

Export the front and inside as separate panel-sized SVGs. With the card open and its inside facing up, align the top of the crease with the drawing origin and the inside right panel on the same carrier position used for the front. Keep the opposite panel clear of the carriage, or plot the message onto a separate insert.

## Outside back

Choose **Card back** and enter a **Top message**, **Middle message** and **Bottom message** in any combination. Each message is centred and drawn with the Detail pen in your chosen back font. Return starts a new line. Messages wrap and scale to keep them apart, with a 12 mm margin at the top and bottom.

Under **Small print**, tick **Include on card** and choose one of 17 **Witty notices**. Licences, recycling tips, resale restrictions, warranties and plotter jokes appear below the bottom message. Edit any notice or select **My own wording** to return to your last custom version. **Restore Grandad’s original licence** brings back the mince-pie clause.

**Boxing Day puzzles** offers two editions each of 9 × 9 Sudoku, 4 × 4 junior Sudoku, a six-clue mini cryptic crossword, a Christmas word search and a maze. The puzzle uses the middle of the back. Choose **No puzzle** to bring your middle message back. Short top and bottom messages leave more room for writing in the grid. The puzzle uses simple stroke lettering and the same Detail pen as the rest of the back.

Choose **View solution** to check the answer and see explanations for the cryptic clues. **Download solution SVG** saves a separate answer sheet with the answers in the Accent colour. The normal back export always contains the unsolved puzzle. Both filenames include the puzzle ID so you can match them later.

Choose **Export SVG → Card back · all pens**. Turn the folded card over from left to right and place it back on the carrier with the outside back facing up, the fold on the right and its top-left corner at the drawing origin. Use **Keep original size and position**.

## Envelope labelling

Choose **Envelope** and type a name, message or postal address, using Return for each new line. **Use inside recipient** copies the card’s recipient into an empty label. Choose a built-in or imported label font, letter height and line alignment. The address block is centred on the envelope with space above for a stamp and uses the Detail pen.

The closed envelope starts at **156 × 156 mm**. You can change both dimensions independently of the card. **Export SVG** produces pen paths at the envelope’s actual size. For the Writing Robot T-A4, place the empty, closed envelope address-side up, select the corresponding page dimensions and choose **Keep original size and position**.
