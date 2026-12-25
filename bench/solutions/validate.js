export const text = (v, l) => { if (typeof v !== "string" || v.trim() === "") throw new TypeError(`${l} is required`); return v.trim(); };
export const mail = (v) => { if (typeof v !== "string" || !/^[^@\s]+@[^@\s]+$/.test(v)) throw new TypeError("email is invalid"); return v.toLowerCase(); };
