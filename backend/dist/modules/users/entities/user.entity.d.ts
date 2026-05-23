export declare enum UserRole {
    ADMIN = "ADMIN",
    CUSTOMER = "CUSTOMER"
}
export declare class User {
    id: number;
    email: string;
    password: string;
    displayName: string;
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
}
