
const ones = [
    "Zero", "One", "Two", "Three", "Four",
    "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen",
    "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
];

const tens = [
    "", "", "Twenty", "Thirty", "Forty",
    "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
];

function convertBelowThousand(number) {
    let words = [];

    if (number >= 100) {
        words.push(ones[Math.floor(number / 100)], "Hundred");
        number %= 100;
    }

    if (number >= 20) {
        words.push(tens[Math.floor(number / 10)]);
        number %= 10;
    }

    if (number > 0) {
        words.push(ones[number]);
    }

    return words.join(" ");
}

function convertIndianNumber(number) {
    if (number === 0) return "Zero";

    const parts = [];

    const crore = Math.floor(number / 10000000);
    number %= 10000000;

    const lakh = Math.floor(number / 100000);
    number %= 100000;

    const thousand = Math.floor(number / 1000);
    number %= 1000;

    const remainder = number;

    if (crore > 0) {
        parts.push(convertBelowThousand(crore), "Crore");
    }

    if (lakh > 0) {
        parts.push(convertBelowThousand(lakh), "Lakh");
    }

    if (thousand > 0) {
        parts.push(convertBelowThousand(thousand), "Thousand");
    }

    if (remainder > 0) {
        parts.push(convertBelowThousand(remainder));
    }

    return parts.join(" ");
}

export function numberToIndianWords(amount) {
    const value = Number(amount);

    if (!Number.isFinite(value) || value < 0) {
        return "Invalid Amount";
    }

    const roundedAmount = Math.round((value + Number.EPSILON) * 100) / 100;

    const rupees = Math.floor(roundedAmount);
    const paise = Math.round((roundedAmount - rupees) * 100);

    let result = `Rupees ${convertIndianNumber(rupees)}`;

    if (paise > 0) {
        result += ` and ${convertIndianNumber(paise)} Paise`;
    }

    return `${result} Only`;
}
