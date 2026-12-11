export function getDashboardPath(role) {

    switch (role) {

        case "CUSTOMER":
            return "/customer/dashboard";

        case "MECHANIC":
            return "/mechanic/dashboard";

        case "ADMIN":
            return "/admin/dashboard";

        default:
            return "/unauthorized";
    }
}