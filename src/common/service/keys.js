export const userRevokeKey = ({sub , jti}) => {
    return `user::${sub}::revoke::${jti}`
}
export const userRevokeBase = ({sub , jti}) => {
    return `user::${sub}*`;
}
export const userOTPKey = ({ id }) => {
    id = id.toString()
  return `user::${id}::otp`;
};
