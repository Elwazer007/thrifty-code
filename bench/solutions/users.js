import { text, mail } from "./validate.js";
export const createUser = ({ name, email }) => ({ name: text(name, "name"), email: mail(email) });
