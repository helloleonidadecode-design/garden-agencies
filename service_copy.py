"""Buying guides. Examples illustrate specifications, never completed orders or stock."""
guides = {
    'import-export': {
        'heading': 'Planning a shipment',
        'points': [
            ('Where does the supplier’s quote end?',
             'A price for goods at the factory and a price for delivery to your warehouse cover different parts of the journey. Send the named place and the shipping terms exactly as they appear on the offer. If your supplier has quoted two options, include both. We can ask which charges each price covers and where you would need to arrange the next leg.'),
            ('Choosing a route into Mumbai',
             'For a sea shipment, tell us if the goods need to arrive at Nhava Sheva (JNPA) or if another port would work. For air freight, give us the airport and the date you need the goods at your premises. A shipment due at a factory in Pune on Friday needs a different timetable from one that only has to reach Mumbai that day.'),
            ('What to ask your supplier for',
             'Carton dimensions, gross weight and the number of pallets help us request a freight estimate. For machinery, ask for the packed dimensions rather than the dimensions of the installed machine. Mention anything that changes how it can travel, such as a crate that must stay upright or a delivery address with limited truck access.'),
        ],
        'example': 'We have a supplier in Singapore for 24 cartons of electronic components. The supplier can deliver to the airport. We need an onward freight quote and delivery to our warehouse in Thane by 18 June.',
        'faq': [
            ('Do I need an HS code before asking for a quote?',
             'You can start with a plain description of the goods, what they are made of and how you use them. If the supplier has listed a Harmonized System (HS) code, include it with the product description so the clearance team can review both.'),
            ('Can you help with only part of the journey?',
             'Yes. Tell us who has already booked freight and which part you want us to coordinate. For instance, a buyer may have arranged transport to the port but still need help with clearance and local delivery.'),
            ('What if I am exporting from India?',
             'Tell us where to collect the goods, which country they’re going to and which port or delivery address the buyer prefers. Mention any packing or documentation requirements in the purchase order. A summary is enough for the first conversation.')
        ]},
    'semiconductors': {
        'heading': 'Component sourcing questions',
        'points': [
            ('Which parts belong on the list?',
             'You can group a microcontroller, a memory device and a voltage regulator in one enquiry. Keep the manufacturer’s order code beside each quantity. If your design names a particular maker, such as STMicroelectronics or Texas Instruments, say whether that choice is mandatory. We check each line with suppliers before quoting.'),
            ('Small differences in part numbers',
             'Two devices in the same family may use different pin layouts or packages. A shortened code can also leave out a temperature grade or packing option. Copy the full code from your approved parts list. If the code on an old invoice differs from the one on the drawing, flag the difference so we can clarify it before requesting prices.'),
            ('Prototype or production run?',
             'A workshop building ten prototypes may accept cut tape. An assembly line may need full reels in a particular orientation. Tell us how your team will fit the components, the minimum quantity you need on the first delivery and the quantity you expect to order later. We can ask for separate prices and lead times for those quantities.'),
        ],
        'example': 'We need 250 units of STM32F103C8T6 for assembly in Navi Mumbai. Please quote for this exact part, specify the packaging and confirm whether you can supply 50 units earlier for a pilot run.',
        'faq': [
            ('Can I request an alternative for a discontinued part?',
             'Yes. Mark that line as open to alternatives and list the electrical, package and temperature requirements your engineers need to preserve. Your engineering team can review any proposed substitute before you place an order.'),
            ('How do I share a long bill of materials?',
             'Email the list as a spreadsheet with one item per row. For each item, include the manufacturer’s name, the order code, the quantity and any approved alternatives. Remove confidential design notes, customer details and prices you do not want to share.'),
            ('What should I include if I need traceability?',
             'Specify which records your quality team needs and any restrictions on date codes or mixed lots. We can ask suppliers what they can provide with the quoted parts. Confirm the documentation you need before accepting an offer.')
        ]},
    'metals': {
        'heading': 'Buying and selling metal',
        'points': [
            ('What is the material specification?',
             'For stainless steel, identify the specified grade, such as 304 or 316, along with the finish and thickness. A coil enquiry also needs the width and preferred weight per coil. For aluminium sections, include the alloy, temper and cut length if you know them. State whether the buyer needs a mill test certificate with the goods.'),
            ('How is the scrap stored?',
             'Clean offcuts of a single grade and a mixed bin of turnings are different lots. A buyer will want to know whether the material contains oil, insulation, moisture or other metals. Describe how it is packed and whether the seller can load it. If the lot is still growing, give the current estimate and the expected collection date.'),
            ('Comparing collected and delivered prices',
             'If one seller quotes per kilogram at the yard and another quotes per tonne including delivery, first convert both prices to the same unit. Ask who pays for weighing, loading and transport. Identify which weighbridge reading would be used and whether the quoted amount covers the full lot or a smaller trial quantity.'),
        ],
        'example': 'We have approximately three tonnes of sorted stainless steel 304 sheet offcuts in Bhiwandi. The material is in bins and a forklift is available. Please quote for collection of the full lot next week.',
        'faq': [
            ('Can I enquire without knowing the exact grade?',
             'Yes. Describe the original product and any markings you can read. Tell us what is known and what is uncertain. A buyer may ask to inspect or test a sample before giving a firm price.'),
            ('Do you handle recurring scrap enquiries?',
             'You can ask about regular collections. Provide the estimated quantity per week or month, the space available for storage and any restrictions on vehicle access. We will check possible arrangements with prospective buyers.'),
            ('Can I send photos of a lot?',
             'Yes. Email us or use WhatsApp to send a photo of the whole lot and a close-up of the material. Include the estimated weight in your message. Crop out unrelated documents, people and vehicle numbers.')
        ]},
    'machinery': {
        'heading': 'Specifying production equipment',
        'points': [
            ('Start with the bottleneck',
             'A packaging line may need a faster sealing machine, or it may simply lose time while operators change pack sizes. Describe the step that holds up production. For a conveyor, include the size and weight of the item, the distance it must travel and the height at each end. For a press, mention the material and the operation you want to perform.'),
            ('How much output do you need?',
             'A rated speed in pieces per minute is hard to compare with a target in finished cartons per shift. Share the shift length, product sizes and time allowed for changeovers. If you run several products on the same machine, give the smallest and largest sizes and the one you run most often.'),
            ('Will it fit at your site?',
             'Include the available floor area and any limits along the route from the unloading point to the work area. A machine may fit on the shop floor but be too wide for the loading door. Tell us what power and compressed air supplies are available and who will arrange unloading and installation.'),
        ],
        'example': 'Our packaging line in Vasai needs a conveyor to move 12 kg cartons between two stations four metres apart. Please quote for one unit and show freight, installation and spare parts separately.',
        'faq': [
            ('Can you source a replacement for an existing machine?',
             'Tell us the make and model of the machine and what you use it for. If you want a different model, list the fixtures, controls or connections that must still work with the replacement. You can send a photo of the rating plate by email.'),
            ('Does a quotation include commissioning?',
             'That depends on the supplier’s offer. Ask for commissioning, operator training and any site visits to be shown separately. Include the installation city so the supplier can account for travel and on-site time.'),
            ('How should I compare two machinery quotations?',
             'Check the output for your own material and product size. Look at what comes with the machine, including tooling, controls and spares. Ask when it can leave the factory and how long transport and commissioning are expected to take.')
        ]},
    'business-advisory': {
        'heading': 'Before a project discussion',
        'points': [
            ('Preparing for a redevelopment meeting',
             'If your housing society is comparing proposals, list the questions each developer still needs to answer. Start with the area, the type of property and the stage of discussions. Tell us who is coordinating the meeting and what the members need to decide. We can help you prepare for the meeting and follow up with each developer afterwards.'),
            ('Reviewing an auction notice',
             'Send the public notice or a link to it, the lot reference and any dates for inspection or registration. If a lot includes machinery, note whether you need help asking about access, dismantling or transport. We can put the practical questions in order before you speak with the auction organiser. You decide whether to participate and what to bid.'),
            ('Following up on a commercial matter',
             'For an outstanding invoice, a short timeline of the order, delivery and last reply is usually enough to begin. For a funding discussion, describe the business purpose and the stage of your project. We can coordinate conversations and document requests. Keep account numbers, identity papers and confidential correspondence out of the initial enquiry.'),
        ],
        'example': 'Our housing society in Goregaon has two redevelopment proposals. We have a committee meeting next month and need help comparing the information each developer has provided and listing the questions that remain open.',
        'faq': [
            ('Can I ask for help with one meeting?',
             'Yes. Share the proposed date, who will attend and what you would like to have ready beforehand. A list of unresolved questions helps us agree on the work needed for that particular meeting.'),
            ('Do you provide legal opinions or investment advice?',
             'Our role is project coordination and liaison. Bring questions about legal rights, agreements or investment decisions to your own qualified adviser. We can help organise the information you want to discuss with them.'),
            ('What if a deadline is close?',
             'Include the date and time in the first line of your enquiry, along with what needs to happen by then. Call the Mumbai office to check availability. An enquiry alone does not confirm that someone will attend or act on your behalf.')
        ]},
}
