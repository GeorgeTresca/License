import * as yup from 'yup';

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const loginSchema = yup.object().shape({
    email: yup
        .string()
        .matches(emailRegex, "Invalid email format")
        .required("Email is required"),
    password: yup
        .string()
        .required("Password is required")
});

export const registerSchema = yup.object().shape({
    username: yup
        .string()
        .min(3, "Username must be at least 3 characters long")
        .max(20, "Username must be less than 20 characters long")
        .required("Username is required"),
    email: yup
        .string()
        .matches(emailRegex, "Invalid email format")
        .required("Email is required"),
    password: yup
        .string()
        .min(6, "Password must be at least 6 characters long")
        .required("Password is required"),
    profilePicture: yup
        .mixed()
        .required("Profile picture is required")
});
