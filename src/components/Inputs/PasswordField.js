import React from 'react';
import { TextField, IconButton } from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
/**
 *
 * @param {String} label
 * @param {String} placeholder
 * @param {String} errMsg
 * @param {Array} inputProps
 * @returns
 */
const PasswordField = (props) => {
    return (

        <TextField
            id={props.id}
            label={props.label}
            fullWidth
            error={Boolean(props.errMsg ?? '')}
            helperText={Boolean(props.errMsg ?? '')}
            type={props.type}
            placeholder={props.placeholder ?? ''}   
            InputProps={{
                endAdornment: <InputAdornment position="end">
                      <IconButton
                            aria-label="toggle password visibility"
                            onClick={() => props.setShowPassword(!props.showPassword)}
                      >
                            {props.showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                </InputAdornment>,
                autoComplete: "off"
          }}
            {...props}
             />
    )
}

export default PasswordField;