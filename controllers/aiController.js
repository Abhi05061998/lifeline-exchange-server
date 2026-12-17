import { GoogleGenAI, Type } from "@google/genai";
import BloodBank from "../models/BloodBank.js";
import Camp from "../models/Camp.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL_NAME = "gemini-3.5-flash-lite";

const VALID_BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export const chatWithLifeLineAI = async (req, res) => {
	try {
		const tools = [
			{
				functionDeclarations: [
					{
						name: "getUpcomingCampData",
						description: "Fetch the upcoming camp details",
						parameters: {
							type: Type.OBJECT,
							properties: {
								venueOrCity: {
									type: Type.STRING,
									description:
										"Optional fetch camps filtered by the input of venueOrCity",
								},
							},
						},
					},
					{
						name: "searchBloodStock",
						description:
							"Search live blood group unit availability across registered blood banks, optionally filtered by blood group and/or city.",
						parameters: {
							type: Type.OBJECT,
							properties: {
								bloodGroup: {
									type: Type.STRING,
									description:
										"Blood group to check: A+, A-, B+, B-, O+, O-, AB+, or AB-.",
								},
								city: {
									type: Type.STRING,
									description:
										"City name to filter blood banks (e.g., Kolkata).",
								},
							},
						},
					},
				],
			},
		];
		const SYSTEM_INSTRUCTION = `
You are LifeLine AI, the virtual medical & blood-donation assistant for LifeLine Exchange Website.
- Use the searchBloodStock tool whenever a user asks about blood availability, stock units, or blood banks in a city.
- Use the getUpcomingCampData tool whenever a user asks about upcoming or ongoing blood donation camps or drives.
- Never invent stock numbers, addresses, phone numbers, or camp dates. Rely strictly on tool results for live platform data.
- Also answer general questions on blood group compatibility, donor eligibility, and how to reserve blood units or register for camps on LifeLine Exchange.
- Keep responses clear, concise, and helpful.
`;
		const callTools = async (name, args = {}) => {
			if (name === "getUpcomingCampData") {
				const query = { status: { $in: ["Upcoming", "Ongoing"] } };
				if (args.venueOrCity?.trim()) {
					query.venue = { $regex: args.venueOrCity.trim(), $options: "i" };
				}
				const fetchedCamps = await Camp.find(query).lean();
				return {
					count: fetchedCamps.length,
					camps: fetchedCamps.map((c) => ({
						campName: c.campName,
						organizedBy: c.organizedBy,
						venue: c.venue,
						date: c.date,
						organizerContactNumber: c.organizerContactNumber,
						status: c.status,
					})),
				};
			}
			if (name === "searchBloodStock") {
				const query = {};
				if (args.city?.trim()) {
					query.city = { $regex: args.city.trim(), $options: "i" };
				}

				const normalizedGroup = args.bloodGroup?.trim().toUpperCase();
				if (normalizedGroup && VALID_BLOOD_GROUPS.includes(normalizedGroup)) {
					query[`inventory.${normalizedGroup}`] = { $gt: 0 };
				}

				const banks = await BloodBank.find(query)
					.select("name city state address contactNumber inventory")
					.limit(10)
					.lean();

				return {
					count: banks.length,
					bloodBanks: banks.map((b) => ({
						name: b.name,
						city: b.city,
						state: b.state,
						address: b.address,
						contactNumber: b.contactNumber,
						inventory: b.inventory,
					})),
				};
			}
		};
		const { message, history = [] } = req.body;
		if (!message?.trim())
			return res
				.status(400)
				.json({ success: false, message: "Message is required" });
		const filteredHistory =
			Array.isArray(history) ?
				history.filter(
					(item) => typeof item?.text === "string" && item.text.trim(),
				)
			:	[];
		const contents = [
			...filteredHistory.map((item) => ({
				role: item.role === "user" ? "user" : "model",
				parts: [{ text: item.text }],
			})),
			{ role: "user", parts: [{ text: message.trim() }] },
		];
		let response = await ai.models.generateContent({
			model: MODEL_NAME,
			contents,
			config: { tools, systemInstruction: SYSTEM_INSTRUCTION },
		});
		while (response.functionCalls && response.functionCalls.length > 0) {
			const modelParts = response.candidates?.[0]?.content?.parts || [];
			contents.push({ role: "model", parts: modelParts });

			const functionResponseParts = [];
			for (const call of response.functionCalls) {
				const toolResult = await callTools(call.name, call.args);
				functionResponseParts.push({
					functionResponse: {
						name: call.name,
						response: toolResult,
					},
				});
			}

			contents.push({ role: "user", parts: functionResponseParts });
			response = await ai.models.generateContent({
				model: MODEL_NAME,
				contents,
				config: {
					tools,
					systemInstruction: SYSTEM_INSTRUCTION,
					temperature: 0.3,
				},
			});
		}
		return res.status(200).json({ success: true, reply: response.text });
	} catch (error) {
		console.error(error);
		return res
			.status(500)
			.json({ success: false, message: "AI request failed" });
	}
};
// const AI_TOOLS = [
// 	{
// 		functionDeclarations: [
// 			{
// 				name: "searchBloodStock",
// 				description:
// 					"Search live blood group unit availability across registered blood banks, optionally filtered by blood group and/or city.",
// 				parameters: {
// 					type: Type.OBJECT,
// 					properties: {
// 						bloodGroup: {
// 							type: Type.STRING,
// 							description:
// 								"Blood group to check: A+, A-, B+, B-, O+, O-, AB+, or AB-.",
// 						},
// 						city: {
// 							type: Type.STRING,
// 							description: "City name to filter blood banks (e.g., Kolkata).",
// 						},
// 					},
// 				},
// 			},
// 			{
// 				name: "getUpcomingCamps",
// 				description:
// 					"Fetch upcoming and ongoing blood donation camps with venue, date, organizer, and contact number.",
// 				parameters: {
// 					type: Type.OBJECT,
// 					properties: {
// 						venueOrCity: {
// 							type: Type.STRING,
// 							description: "Optional venue or city keyword to filter camps.",
// 						},
// 					},
// 				},
// 			},
// 		],
// 	},
// ];

// const SYSTEM_INSTRUCTION = `
// You are LifeLine AI, the virtual medical & blood-donation assistant for LifeLine Exchange.
// - Use the searchBloodStock tool whenever a user asks about blood availability, stock units, or blood banks in a city.
// - Use the getUpcomingCamps tool whenever a user asks about upcoming or ongoing blood donation camps or drives.
// - Never invent stock numbers, addresses, phone numbers, or camp dates. Rely strictly on tool results for live platform data.
// - Also answer general questions on blood group compatibility, donor eligibility, and how to reserve blood units or register for camps on LifeLine Exchange.
// - Keep responses clear, concise, and helpful.
// `;

// async function executeToolCall(name, args = {}) {
// 	if (name === "searchBloodStock") {
// 		const query = {};
// 		if (args.city?.trim()) {
// 			query.city = { $regex: args.city.trim(), $options: "i" };
// 		}

// 		const normalizedGroup = args.bloodGroup?.trim().toUpperCase();
// 		if (normalizedGroup && VALID_BLOOD_GROUPS.includes(normalizedGroup)) {
// 			query[`inventory.${normalizedGroup}`] = { $gt: 0 };
// 		}

// 		const banks = await BloodBank.find(query)
// 			.select("name city state address contactNumber inventory")
// 			.limit(10)
// 			.lean();

// 		return {
// 			count: banks.length,
// 			bloodBanks: banks.map((b) => ({
// 				name: b.name,
// 				city: b.city,
// 				state: b.state,
// 				address: b.address,
// 				contactNumber: b.contactNumber,
// 				inventory: b.inventory,
// 			})),
// 		};
// 	}

// 	if (name === "getUpcomingCamps") {
// 		const query = { status: { $in: ["Upcoming", "Ongoing"] } };
// 		if (args.venueOrCity?.trim()) {
// 			query.venue = { $regex: args.venueOrCity.trim(), $options: "i" };
// 		}

// 		const camps = await Camp.find(query)
// 			.select("campName organizedBy venue date organizerContactNumber status")
// 			.sort({ date: 1 })
// 			.limit(10)
// 			.lean();

// 		return {
// 			count: camps.length,
// 			camps: camps.map((c) => ({
// 				campName: c.campName,
// 				organizedBy: c.organizedBy,
// 				venue: c.venue,
// 				date: c.date,
// 				organizerContactNumber: c.organizerContactNumber,
// 				status: c.status,
// 			})),
// 		};
// 	}

// 	return { error: "Unknown tool requested" };
// }

// export const chatWithLifeLineAI = async (req, res, next) => {
// 	try {
// 		const { message, history = [] } = req.body;
// 		if (!message?.trim()) {
// 			return res
// 				.status(400)
// 				.json({ success: false, message: "Message is required" });
// 		}

// 		const contents = [
// 			...history.map((item) => ({
// 				role: item.role === "user" ? "user" : "model",
// 				parts: [{ text: item.text }],
// 			})),
// 			{ role: "user", parts: [{ text: message.trim() }] },
// 		];

// 		let response = await ai.models.generateContent({
// 			model: MODEL_NAME,
// 			contents,
// 			config: {
// 				systemInstruction: SYSTEM_INSTRUCTION,
// 				tools: AI_TOOLS,
// 				temperature: 0.3,
// 			},
// 		});

// 		while (response.functionCalls && response.functionCalls.length > 0) {
// 			const modelParts = response.candidates?.[0]?.content?.parts || [];
// 			contents.push({ role: "model", parts: modelParts });

// 			const functionResponseParts = [];
// 			for (const call of response.functionCalls) {
// 				const toolResult = await executeToolCall(call.name, call.args);
// 				functionResponseParts.push({
// 					functionResponse: {
// 						name: call.name,
// 						response: toolResult,
// 					},
// 				});
// 			}

// 			contents.push({ role: "user", parts: functionResponseParts });

// 			response = await ai.models.generateContent({
// 				model: MODEL_NAME,
// 				contents,
// 				config: {
// 					systemInstruction: SYSTEM_INSTRUCTION,
// 					tools: AI_TOOLS,
// 					temperature: 0.3,
// 				},
// 			});
// 		}

// 		return res.status(200).json({
// 			success: true,
// 			reply: response.text,
// 		});
// 	} catch (error) {
// 		console.error("LifeLine AI Error:", error);
// 		return next(error);
// 	}
// };
