export interface LoginDto {
    username: string;
    password: string;
}

export interface User {
    username: string;
    roles: string[];
    token: string;
}

export interface LoginResponse {
    token: string;
    username: string;
    roles: string[];
}