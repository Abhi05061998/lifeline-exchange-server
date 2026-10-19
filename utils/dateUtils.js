export const dateToObjectFunction = (dateString) => {
	if (dateString) {
		const parts = dateString.split("/");
		// Note: Month is 0-indexed in JavaScript (August is 7)
		const dateObject = new Date(Date.UTC(parts[2], parts[1] - 1, parts[0]));
		return dateObject.toISOString();
	} else {
		return null;
	}
};
export const objectToDateFunction = (dateString) => {
	if (dateString) {
		const date = new Date(dateString);
		const day = String(date.getDate()).padStart(2, "0");
		const month = String(date.getMonth() + 1).padStart(2, "0"); // Note: getMonth() is 0-indexed (January is 0)
		const year = date.getFullYear();

		const formattedDate = `${day}/${month}/${year}`;
		return formattedDate; // Output: "20/09/2026"
	} else {
		return null;
	}
};
