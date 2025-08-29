import React, { useEffect, useState } from "react";
import { Box } from '@mui/system';
import Link from '@mui/material/Link';
import { Card, Divider, Grid, Stack, TextField, Typography } from "@mui/material";
import { useForm } from "react-hook-form";

import LoadingButton from "../../components/Buttons/LoadingButton";
import { useMetaData, useUser } from "../../features";
import { useNavigate } from "react-router-dom";
import ROUTES from "../../configs/_routes";
import { useNoti } from "../../providers";
import ReCAPTCHA from "react-google-recaptcha";
import { captchaClientKey } from '../../configs'
import { ThemeLogo } from "../../components";
import { asymmetricEncrypt } from '../../utils/crypt';
import PasswordField from "../../components/Inputs/PasswordField";
import envSetting from "../../configs/_setting";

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

const LandingPage = () => {
      const {
            logIn,
            sendMail,
            // changeAuth,
            isAuth,
            isFirstLogin,
            isLoading,
            isSuccess,
            isError,
            errorMsg,
      } = useUser();
      let navigate = useNavigate();
      const { showNoti } = useNoti();
      const [session, setSession] = React.useState(0);
      const { fetchMetaData } = useMetaData();
      const [CAPTCHA, setCAPTCHA] = useState();
      const varExt = process.env.REACT_APP_ENV == "development" ? '-dev' : process.env.REACT_APP_ENV == 'staging' ? '-stag' : ''


      useEffect(() => {
            if (isAuth & !isFirstLogin) {
                  // TO INTEGRATE with DEFAULT PAGE 
                  navigate(ROUTES.ADMIN_DASHBOARD);
            } else if (isAuth & isFirstLogin) {
                  navigate(ROUTES.CHANGE_PASSWORD)
            }
            setCAPTCHA(false);
      }, []);

      async function handleOnLogin(val) {
            const data = {
                  mail: val.mail,
                  password: asymmetricEncrypt(val.password),
                  token: CAPTCHA
            }
            // changeAuth(data); // need for testing
            // navigate(ROUTES.SAMPLE);
            // localStorage.removeItem('persist:vshop');
          

            try {
                  const { fe_route, is_first_login } = await logIn(data);
                  fetchMetaData();
                  is_first_login ? navigate(ROUTES.CHANGE_PASSWORD) : navigate('/' + fe_route);
            }
            catch ({ errMsg, errData }) {
                  showNoti(errMsg, 'error');
                  if (errMsg === "Invalid repcaptcha") {
                        setCAPTCHA(null);
                  }
                  return Promise.reject(errData);
            }
      }

      function handleOnForgotPassword(data) {
            sendMail(data).then(() => {
                  showNoti('We have send cofirmation link to your email.', 'success');
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            });
      }

      return (
            <Box sx={root}>
                  <Box sx={imageContainer}>
                        {
                              CAPTCHA ? (
                                    <Card sx={{ width: 850 }}>
                                          <Grid container>
                                                <Grid item xs={6} sx={{ display: 'flex', flexDirection: 'column', pt: 6, pb: 6, pl: 12, pr: 12 }}>
                                                      {
                                                            session === 0
                                                                  ? <LoginSession
                                                                        isLoading={isLoading}
                                                                        isError={isError}
                                                                        errMsg={errorMsg}
                                                                        onLoginClick={handleOnLogin}
                                                                        onForgotPasswordClick={() => setSession(1)} />

                                                                  : <ForgotPasswordSession
                                                                        isLoading={isLoading}
                                                                        isSuccess={isSuccess}
                                                                        isError={isError}
                                                                        errMsg={errorMsg}
                                                                        onConfirmClick={handleOnForgotPassword}
                                                                        onSignInLinkClick={() => setSession(0)} />
                                                      }
                                                      <Box sx={{ flexGrow: 1, mt: 8 }} />
                                                      <Divider />

                                                      <Box sx={{ fontSize: '10px', mt: 4 }}>
                                                            ©2023 Tun Yat | v{process.env.REACT_APP_VERSION + varExt}
                                                      </Box>

                                                </Grid>
                                                <Grid item xs={6}>
                                                      <img src="/images/loginBanner.png" width={'100%'} height={'100%'} />
                                                </Grid>
                                          </Grid>
                                    </Card>
                              ) : (
                                    <>
                                          <ThemeLogo size={80} />
                                          <Typography variant="h1">Welcome to {envSetting.title}</Typography>
                                          <Typography variant="h6" width={400} mb={10}>{`Please complete the Google's security check below to prove that you are not a robot.`}</Typography>
                                          
                                          
                                          <ReCAPTCHA
                                                sitekey={captchaClientKey}
                                                onChange={(val) => setCAPTCHA(val)} />
                                    </>
                              )
                        }
                  </Box>
            </Box>

      )
};


/**
 * # Login
 * @param {Event} onLoginClick will return data {email, pass}
 * @param {Event} onForgotPasswordClick
 * @param {Boolean} isLoading
 * @param {Boolean} isError
 * @param {String} errMsg
 * @returns 
 */
const LoginSession = (props) => {
      const [showPassword, setShowPassword] = React.useState(false);
      const inputRefs = React.useRef([]);
      const [isCounterStarted, setIsCounterStarted] = React.useState(false);

      const {
            register,
            handleSubmit,
            formState: { errors },
      } = useForm();

      function onSubmit(data) {
            props.onLoginClick(data).catch(errData => {
                  if (!errData) return;

                  const { is_attempt_exceeded } = errData;
                  if (is_attempt_exceeded) {
                        setIsCounterStarted(true);
                  }
            })
      }

      function handleOnKeyDown(e) {
            if (e.keyCode == 13) {
                  if (e.target.id == 'txtEmail') {
                        inputRefs.current[1].focus();
                  }
                  if (e.target.id == 'txtPassword') {
                        handleSubmit((d) => onSubmit(d))()
                  }
            }
      }

      return (
            <Box component="form">
                  <Stack spacing={4}>

                        <Box>
                              <img src={envSetting.logo}  width={75} height={75} style={{ marginLeft: -5 }} />
                              <Typography variant="h2" sx={{ textAlign: 'center', fontStyle: 'normal', fontWeight: '700', fontSize: '28px', lineHeight: '42px' }}>
                                    Login
                              </Typography>
                        </Box>
 
                        <TextField
                              fullWidth
                              autoFocus
                              id="txtEmail"
                              label='Email'
                              onKeyDown={handleOnKeyDown}
                              error={Boolean(errors?.mail)}
                              helperText={errors?.mail?.message}
                              placeholder="Type your email"
                              inputRef={(ref) => inputRefs.current[0] = ref}
                              inputProps={register("mail", { required: 'Need to fill E-mail.', pattern: { value: /\S+@\S+\.\S+/, message: "Does not match email format." } })}
                        />
                        <PasswordField
                              id="txtPassword"
                              label='Password'
                              fullWidth
                              onKeyDown={handleOnKeyDown}
                              error={Boolean(errors?.password)}
                              helperText={errors?.password?.message}
                              type={showPassword ? 'text' : 'password'}
                              placeholder="Type your password"
                              inputRef={(ref) => inputRefs.current[1] = ref}
                              inputProps={register("password", {
                                    required: 'Need to enter password'
                              })}
                              showPassword={showPassword}
                              setShowPassword={setShowPassword}
                        />
                        <CountDownTimer
                              isStarted={isCounterStarted}
                              noOfSeconds={60}
                              onFinish={() => {
                                    setIsCounterStarted(false);
                              }}
                        />

                        <LoadingButton
                              label={'Log In'}
                              onClick={handleSubmit(onSubmit)}
                              isLoading={props.isLoading}
                              disabled={isCounterStarted}
                              isError={props.isError}
                              sx={{ height: '48px' }}
                              errMsg={''} />

                        <Box sx={{ textAlign: 'end', m: 0 }}>
                              <Link variant="h6" onClick={() => props.onForgotPasswordClick()} sx={{ cursor: 'pointer', m: 0 }} underline="none" >
                                    Forgot Password?
                              </Link>
                        </Box>
                  </Stack>
            </Box>

      )
}

const CountDownTimer = ({ isStarted = false, noOfSeconds = 0, onFinish }) => {
      const [count, setCount] = React.useState(noOfSeconds);

      React.useEffect(() => {
            if (!isStarted) {
                  setCount(noOfSeconds);
                  return;
            }

            const interval = setInterval(() => {
                  if (count <= 0) {
                        clearInterval(interval);
                        typeof onFinish == 'function' && onFinish();
                        return;
                  }
                  setCount(prevCount => prevCount - 1);
            }, 1000);

            return () => clearInterval(interval);

      }, [isStarted, count]);

      return (
            isStarted &&
            <Typography variant="caption" sx={{ textAlign: "left", margin: 0, color: "#dc3545", padding: 0 }}>
                  Try again after <strong>{count}</strong>s
            </Typography>
      )
}

/**
 * # Forgot Password Session
  * @param {Event} onSignInLinkClick
 * @param {Event} onConfirmClick will return email address
 * @param {Boolean} isSuccess
 * @param {Boolean} isLoading
 * @param {Boolean} isError
 * @param {String} errMsg
 * @returns 
 */
const ForgotPasswordSession = (props) => {
      // const [email, setEmail] = React.useState('');

      const {
            register,
            handleSubmit,
            formState: { errors },
      } = useForm();

      function onSubmit(data) {
            props.onConfirmClick(data);
      }

      return (
            <Stack spacing={4} component='form'>
                  <Box>
                        <img src={envSetting.logo}  width={75} height={75} style={{ marginLeft: -5 }} />
                        <Typography variant="h2" sx={{ textAlign: 'center', fontStyle: 'normal', fontWeight: '700', fontSize: '28px', lineHeight: '42px' }}>
                              Forgot Password
                        </Typography>
                  </Box>

                  <TextField
                        label='Email'
                        placeholder="Type your email"
                        error={Boolean(errors?.mail)}
                        helperText={errors?.mail?.message}
                        inputProps={register("mail", {
                              required: 'Need to fill E-mail.',
                              pattern: {
                                    value: /\S+@\S+\.\S+/,
                                    message: "Does not match email format."
                              }
                        })}
                  />

                  <LoadingButton
                        label={'Confirm'}
                        onClick={handleSubmit(onSubmit)}
                        isLoading={props.isLoading}
                        isError={props.isError}
                        sx={{ height: '48px' }}
                        errMsg={''} />


                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', }}>
                        <Typography variant="body1" sx={{ textAlign: 'end' }}>
                              Do you have account?
                        </Typography>
                        <Link variant="body1" underline="none" sx={{ cursor: 'pointer', ml: 2 }} onClick={() => props.onSignInLinkClick()}>
                              Sign In
                        </Link>
                  </Box>
            </Stack>
      )
}



export default LandingPage;
