import bcrypt from "bcryptjs";

class CryptoUtils {
    private static readonly salt = 15;
    //encrypt password
    public static async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, this.salt);
    }

    public static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
        return await bcrypt.compare(password, hashedPassword);
    }
}

export default CryptoUtils;