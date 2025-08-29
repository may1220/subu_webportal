import React, { useState } from 'react';
import { Box, IconButton, Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { LoadingButton } from '../../components';
import ReCAPTCHA from "react-google-recaptcha";
import { captchaClientKey } from '../../configs'
import { useUser } from '../../features';
import { useNoti } from '../../providers';
import { useNavigate } from 'react-router-dom';
import ROUTES from '../../configs/_routes';
import { asymmetricEncrypt } from '../../utils/crypt';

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

const ChangePasswordPage = () => {
      const inputRefs = React.useRef([]);
      const { changePassword, userData, logOutUser, isLoading } = useUser();
      const { is_first_login } = userData;
      const { showNoti } = useNoti();
      let navigate = useNavigate();
      const [CAPTCHA, setCAPTCHA] = useState();

      const {
            register,
            handleSubmit,
            // setValue,
            formState: { errors },
      } = useForm();

      const handleNewUser = () => {
            navigate(ROUTES.LANDING);
      }

      const handleOldUser = async () => {
            await logOutUser();
            navigate(ROUTES.LANDING);
      }

      function onSubmit(data) {
            let pw_data = {
                  user_id: userData._id, // this will not need after jwt middlewere is api
                  new_password: asymmetricEncrypt(data.confirmPassword),
                  old_password: asymmetricEncrypt(data.oldPassword),
            };
            changePassword(pw_data).then(() => {
                  showNoti('You have changed your password successfully!', 'success');
                  is_first_login ? handleNewUser() : handleOldUser(); // logout and redirect to 
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
                  if (errMsg === "Invalid repcaptcha") {
                        setCAPTCHA(null);
                  }
            });
      }

      function handleOnKeyDown(e) {
            if (e.keyCode == 13) {
                  if (e.target.id == 'txtOldPassword') {
                        inputRefs.current[1].focus();
                  } else if (e.target.id == 'txtNewPassword') {
                        inputRefs.current[2].focus();
                  } else if (e.target.id == 'txtNewConfirmPassword') {
                        is_first_login ? inputRefs.current[1].focus() : inputRefs.current[0].focus();
                        // handleSubmit((d) => onSubmit(d))()
                  }
            }
      }


      return (
            <Box sx={root}>
                  <Box sx={imageContainer}>

                        <Box component="form">

                              <Stack spacing={1}>

                                    <Box>
                                          <img src="/logo512.png" width={75} height={75} style={{ marginLeft: -5 }} />
                                          <Typography variant="h2" sx={{ textAlign: 'center', fontStyle: 'normal', fontWeight: '700', fontSize: '28px', lineHeight: '42px' }}>
                                                Change Password
                                          </Typography>
                                    </Box>
                                    {
                                          !is_first_login && (
                                                <PasswordField
                                                      id="txtOldPassword"
                                                      label='Old Password'
                                                      fullWidth
                                                      placeholder="Type your password"
                                                      onKeyDown={handleOnKeyDown}
                                                      errorMsg={errors?.oldPassword?.message}
                                                      inputRef={(ref) => inputRefs.current[0] = ref}
                                                      inputProps={register("oldPassword", {
                                                            required: 'You must enter old password!'
                                                      })} />
                                          )
                                    }


                                    <PasswordField
                                          id="txtNewPassword"
                                          label='New Password'
                                          placeholder="Type new password"
                                          onKeyDown={handleOnKeyDown}
                                          errorMsg={errors?.newPassword?.message}
                                          inputRef={(ref) => inputRefs.current[1] = ref}
                                          inputProps={register("newPassword", {
                                                required: 'You must enter new password!'
                                          })} />

                                    <PasswordField
                                          id="txtNewConfirmPassword"
                                          label='Confirm Password'
                                          placeholder="Type confirm password"
                                          onKeyDown={handleOnKeyDown}
                                          errorMsg={errors?.confirmPassword?.message}
                                          inputRef={(ref) => inputRefs.current[2] = ref}
                                          inputProps={register("confirmPassword", {
                                                required: 'You must enter confirm password!'
                                          })} />

                                    <ReCAPTCHA
                                          sitekey={captchaClientKey}
                                          onChange={(val) => setCAPTCHA(val)}
                                    />

                                    {

                                    }
                                    <LoadingButton
                                          disabled={CAPTCHA == null ? true : false}
                                          label={'Submit'}
                                          isLoading={isLoading}
                                          onClick={handleSubmit(onSubmit)}
                                          sx={{ height: '48px', mt: 8 }}
                                          variant='contained' />
                                    {
                                          !is_first_login && (
                                                <Button
                                                      variant='outlined'
                                                      sx={{ height: '48px', mt: 8 }}
                                                      onClick={() => navigate(ROUTES.LANDING)}
                                                >
                                                      Cancel
                                                </Button>
                                          )
                                    }


                              </Stack>
                        </Box>

                  </Box>
            </Box>
      )
};

const PasswordField = (props) => {
      const [showPassword, setShowPassword] = React.useState(false);

      return (
            <TextField
                  id={props.id}
                  label={props.label}
                  size='medium'
                  fullWidth
                  onKeyDown={props.onKeyDown}
                  error={Boolean(props.errorMsg)}
                  helperText={props.errorMsg}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={props.placeholder}
                  inputRef={props.inputRef}
                  inputProps={props.inputProps}
                  InputProps={{
                        endAdornment: <InputAdornment position="end">
                              <IconButton
                                    aria-label="toggle password visibility"
                                    onClick={() => setShowPassword((show) => !show)}>
                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                        </InputAdornment>,
                  }} />
      )
}

export default ChangePasswordPage;

