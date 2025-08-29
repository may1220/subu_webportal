import React from "react";
import { Box } from '@mui/system';
// import InputAdornment from '@mui/material/InputAdornment';
// import Visibility from '@mui/icons-material/Visibility';
// import VisibilityOff from '@mui/icons-material/VisibilityOff';
// import IconButton from '@mui/material/IconButton';
import { useForm } from "react-hook-form";

import { Card, Divider, Grid, Stack, Typography } from "@mui/material";
import LoadingButton from "../../components/Buttons/LoadingButton";
import { useUser } from "../../features";
import { useNavigate, useParams } from "react-router-dom";
import ROUTES from "../../configs/_routes";
import { useNoti } from "../../providers";
import { asymmetricEncrypt } from '../../utils/crypt';
import PasswordField from "../../components/Inputs/PasswordField";

const root = {
    textAlign: 'center',
    minHeight: '100vh',
};
const imageContainer = {
    bgcolor: 'background.default',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 'calc(10px + 2vmin)',
    color: 'text.primary',
    // color: 'white'
};

const ResetPasswordPage = () => {
    const {
        verifyEmail,
        resetPassword,

        isLoading,
        isSuccess,
        isError,
        errorMsg
    } = useUser();
    let navigate = useNavigate();
    const { showNoti } = useNoti();
    const token = useParams().param;

    function handleOnReset(val) {
        let data = {
            new_password: asymmetricEncrypt(val.password),
            token: token
        };
        resetPassword(data).then(()=>{
            showNoti('Your password has been changed.', 'success');
        }).catch(errMsg => {
            showNoti(errMsg, 'error');
        });
    }

    React.useEffect(() => {
        // verifyEmail({ token });
        verifyEmail({ token }).then().catch(errMsg => {
            showNoti(errMsg, 'error');
        });
    }, []);

    return (
        <Box sx={root}>
            <Box sx={imageContainer}>
                <Card sx={{ width: 850 }}>
                    <Grid container>
                        <Grid item xs={6} sx={{ display: 'flex', flexDirection: 'column', pt: 6, pb: 6, pl: 12, pr: 12 }}>

                            <ResetPasswordSession
                                isLoading={isLoading}
                                isSuccess={isSuccess}
                                isError={isError}
                                errMsg={errorMsg}
                                onResetClick={handleOnReset}
                                goToLogin={() => navigate(ROUTES.LANDING)}
                            />


                            <Box sx={{ flexGrow: 1, mt: 8 }} />
                            <Divider />

                            <Box sx={{ fontSize: '10px', mt: 4 }}>
                                ©2023 Tun Yat
                            </Box>

                        </Grid>
                        <Grid item xs={6}>
                            <img src="/images/loginBanner.png" width={'100%'} height={'100%'} />
                        </Grid>
                    </Grid>
                </Card>
            </Box>
        </Box>
    )
};


/**
 * # Reset Password
 * @param {Event} onLoginClick will return data {email, pass}
 * @param {Event} onForgotPasswordClick
 * @param {Boolean} isLoading
 * @param {Boolean} isError
 * @param {String} errMsg
 * @returns 
 */
const ResetPasswordSession = (props) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
    const [showNotMatch, setNotMatch] = React.useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm();

    const new_pw = watch('password');

    function handleChangeConfirmPw(val) {
        if (new_pw.slice(0, val.length) !== val) {
            setNotMatch(true);
        } else {
            setNotMatch(false);
        }
    }

    function onSubmit(data) {
        props.onResetClick(data)
    }

    return (
        <Stack spacing={4} component='form'>
            <img src="/logo512.png" width={75} height={75} style={{ marginLeft: -5 }} />
            {
                !props.isSuccess
                    ? <>
                        <Typography variant="h2" sx={{ textAlign: 'start', fontStyle: 'normal', fontWeight: '700', fontSize: '28px', lineHeight: '42px' }}>
                            Reset Password
                        </Typography>

                        <PasswordField
                            label='Password'
                            fullWidth
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Type your password"
                            error={Boolean(errors?.password)}
                            helperText={errors?.password?.message}
                            // onChange={(e) => setData({ ...data, pass: e.target.value })}
                            inputProps={register("password", {
                                required: 'Need to enter password'
                            })}
                            showPassword={showPassword}
                            setShowPassword={setShowPassword}
                            // InputProps={{
                            //     endAdornment: <InputAdornment position="end">
                            //         <IconButton
                            //             aria-label="toggle password visibility"
                            //             onClick={() => setShowPassword((show) => !show)}>
                            //             {showPassword ? <VisibilityOff /> : <Visibility />}
                            //         </IconButton>
                            //     </InputAdornment>,
                            // }}
                             />

                        <PasswordField
                            label='Confirm Password'
                            fullWidth
                            type={showConfirmPassword ? 'text' : 'password'}
                            placeholder="Confirm your password"
                            error={Boolean(showNotMatch || errors?.confirm_pass)}
                            helperText={showNotMatch ? "Password do not match" : errors?.confirm_pass?.message}
                            // onChange={(e) => setData({ ...data, confirm_pass: e.target.value })}
                            onChange={(e) => handleChangeConfirmPw(e.target.value)}
                            inputProps={register("confirm_pass", {
                                required: 'Need to confirm password'
                            })}
                            showPassword={showConfirmPassword}
                            setShowPassword={setShowConfirmPassword}
                            // InputProps={{
                            //     endAdornment: <InputAdornment position="end">
                            //         <IconButton
                            //             aria-label="toggle password visibility"
                            //             onClick={() => setShowConfirmPassword((show) => !show)}>
                            //             {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                            //         </IconButton>
                            //     </InputAdornment>,
                            // }} 
                            />

                        <LoadingButton
                            label={'Reset'}
                            onClick={handleSubmit(onSubmit)}
                            isLoading={props.isLoading}
                            isError={props.isError}
                            errMsg={''} />
                    </>
                    :
                    <>
                        <LoadingButton
                            label={'Go to log in'}
                            onClick={() => props.goToLogin()}
                            isLoading={false}
                            isError={false}
                            errMsg={''} />
                    </>
            }

        </Stack>
    )
}


export default ResetPasswordPage;
