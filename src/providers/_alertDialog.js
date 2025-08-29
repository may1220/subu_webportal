import { Button, Dialog, DialogContent, Typography } from "@mui/material";
import { Box } from "@mui/system";
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import VerifiedIcon from '@mui/icons-material/Verified';
import React, { useEffect, useState } from "react";

const color = {
    Success: '#2AF818',
    Warning: '#ffc107',
    Error: '#dc3545'
}

const useAlert = () => {
    const [dialog, setDialog] = useState({
        isOpen: false,
        type: 'warning',
        title: '',
        description: '',
    });

    useEffect(() => {
        /**
         * clean up after dialog close
         */
        return () => {
            dialog.isOpen && clearDialog();
        }
    }, [dialog.isOpen]);

    const handleClose = () => {
        setDialog(prevState => ({ ...prevState, isOpen: false }));
    }

    const clearDialog = () => {
        setDialog(prevState => {
            return {
                ...prevState,
                title: '',
                description: '',
            }
        });
    }

    /**
     * ## Show Confirm Dialog Box
     * @param {String} type success || error || warning
     * @param {String} title Title of the dialog
     * @param {String} description Short description below the title
     */
    const showAlert = ({ type, title, description }) => {
        setDialog({
            isOpen: true,
            type,
            title,
            description
        });
    }

    const AlertDialog = () => {
        const currentColor = dialog.type == "error" ? color.Error :
            dialog.type == 'warning' ? color.Warning :
                color.Success;
        const CurrentIcon = dialog.type == 'error' ? ErrorOutlineIcon :
            dialog.type == 'warning' ? WarningAmberIcon :
                VerifiedIcon;

        return (
            <Dialog open={dialog.isOpen}>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <CurrentIcon sx={{ fontSize: 150, padding: '20px', color: currentColor }} />
                    <Typography sx={{ typography: 'h1', textAlign: 'center' }}>{dialog.title}</Typography>
                    <Typography sx={{ typography: 'h6', textAlign: 'center' }}>{dialog.description}</Typography>
                    <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '10px', mt: 5 }}>
                        <Button variant="contained" onClick={handleClose}>Ok</Button>
                    </Box>
                </DialogContent>
            </Dialog>
        )
    }

    return {
        showAlert,
        AlertDialog
    }
}

export default useAlert;