import bcrypt from "bcryptjs";

class CryptoUtils {
    private static readonly rounds = 12;
    
    //Hash della Password
    public static async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, this.rounds);
    }

    public static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
        return await bcrypt.compare(password, hashedPassword);
    }
}

export default CryptoUtils;