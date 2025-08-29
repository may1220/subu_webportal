import React from 'react';
import { IconButton, TextField, Grid, Button, Box } from '@mui/material';
import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import InputAdornment from '@mui/material/InputAdornment';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import { useForm } from "react-hook-form";
import { useUser } from '../../features';
import { useNoti } from '../../providers';
import { asymmetricEncrypt } from '../../utils/crypt';
import PasswordField from '../../components/Inputs/PasswordField';

const style = {
      header: {
            display: "flex",
            bgcolor: "rgba(0, 0, 0, 0.12)"
      },
      footer: {
            display: "flex",
            bgcolor: "rgba(0, 0, 0, 0.12)"
      },
};

/**
 * 
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */
const ChangePasswordDialog = (props) => {
      const { changePassword, userData } = useUser();
      const { showNoti } = useNoti();
      const [showOldPassword, setShowOldPassword] = React.useState(false);
      const [showNewPassword, setShowNewPassword] = React.useState(false);
      const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
      const [showNotMatch, setNowMatch] = React.useState(false);

      const { isFirstLogin } = useUser();
      const {
            register,
            handleSubmit,
            formState: { errors },
            watch,
            reset
      } = useForm();

      const new_pw = watch('new_password');

      const handleChange = (e) => {
            if (new_pw.slice(0, e.target.value.length) !== e.target.value) {
                  setNowMatch(true);
            } else {
                  setNowMatch(false);
            }
      }

      const onSubmit = (data) => {

            let pw_data = {
                  user_id: userData._id, // this will not need after jwt middlewere is api
                  new_password: asymmetricEncrypt(data.new_password),
                  old_password: asymmetricEncrypt(data.old_password)
            };
            changePassword(pw_data).then(() => {
                  showNoti('You have changed your password successfully!','success');
                  setTimeout(()=> {props.onClose(); reset()}, 3000);
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            });
      }

      return (
            <Dialog fullScreen open={ isFirstLogin ? true : props.open} maxWidth='md' >
                  <Box sx={style.header}>
                        <DialogTitle>
                              Change Password
                              <IconButton
                                    aria-label="close"
                                    onClick={props.onClose}
                                    sx={{ position: 'absolute', right: 8, top: 12, color: (theme) => theme.palette.grey[500], }}>
                                    <CloseIcon />
                              </IconButton>
                        </DialogTitle>
                  </Box>
                  <DialogContent>
                        <Grid container component="form" direction="row" spacing={2}>
                              <Grid item md={12}>
                                    <PasswordField
                                          size='small'
                                          label='Old Password'
                                          fullWidth
                                          type={showOldPassword ? 'text' : 'password'}
                                          defaultValue=""
                                          error={errors?.old_password}
                                          helperText={errors?.old_password?.message}
                                          inputProps={register("old_password", {
                                                required: 'Need to Fill Current Password'
                                          })}
                                          showPassword={showOldPassword}
                                          setShowPassword={setShowOldPassword}
                                          // InputProps={{
                                          //       endAdornment: <InputAdornment position="end">
                                          //             <IconButton
                                          //                   aria-label="toggle password visibility"
                                          //                   onClick={() => setShowOldPassword(!showOldPassword)}
                                          //             >
                                          //                   {showOldPassword ? <VisibilityOff /> : <Visibility />}
                                          //             </IconButton>
                                          //       </InputAdornment>,
                                          //       autoComplete: "off"
                                          // }}
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextField
                                          size='small'
                                          label='New Password'
                                          fullWidth
                                          type={showNewPassword ? 'text' : 'password'}
                                          defaultValue=""
                                          error={errors?.new_password}
                                          helperText={errors?.new_password?.message}
                                          inputProps={register("new_password", {
                                                required: 'Need New Password'
                                          })}
                                          showPassword={showNewPassword}
                                          setShowPassword={setShowNewPassword}
                                          // InputProps={{
                                          //       endAdornment: <InputAdornment position="end">
                                          //             <IconButton
                                          //                   aria-label="toggle password visibility"
                                          //                   onClick={() => setShowNewPassword(!showNewPassword)}
                                          //             >
                                          //                   {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                          //             </IconButton>
                                          //       </InputAdornment>,
                                          //       autoComplete: "off"
                                          // }}
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextField
                                          size='small'
                                          label='Confirm Password'
                                          fullWidth
                                          type={showConfirmPassword ? 'text' : 'password'}
                                          defaultValue=""
                                          error={showNotMatch || errors?.confirm_password}
                                          helperText={showNotMatch ? "Password do not match" : errors?.confirm_password?.message}
                                          onChange={(e) => handleChange(e)}
                                          inputProps={register("confirm_password", {
                                                required: 'Need to Confirm Password'
                                          })}
                                          showPassword={showConfirmPassword}
                                          setShowPassword={setShowConfirmPassword}
                                          // InputProps={{
                                          //       endAdornment: <InputAdornment position="end">
                                          //             <IconButton
                                          //                   aria-label="toggle password visibility"
                                          //                   onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                          //             >
                                          //                   {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                          //             </IconButton>
                                          //       </InputAdornment>,
                                          //       autoComplete: "off"
                                          // }}
                                    />
                              </Grid>
                        </Grid>
                  </DialogContent>
                  <DialogActions sx={style.footer}>
                        <Button variant='outlined' onClick={props.onClose}>Close</Button>
                        <Button variant='contained' onClick={handleSubmit(onSubmit)}>Submit</Button>
                  </DialogActions>
            </Dialog>
      )
};
export default ChangePasswordDialog;
