import React from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { Close } from '@mui/icons-material';
import { Dialog, DialogContent, Button } from "@mui/material";
import { Box } from "@mui/system";
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, LoadingButton, TextBox } from "../../components";
import { useDonor } from "../../features";

const validationSchema = yup.object().shape({
    name: yup.string().required('Name is required'),
    code: yup.string().required('Code is required'),
    address: yup.string().required("Address is required!"),
});

const CreateDonorDialog = ({ isOpen=false, handleClose }) => {
    const { apiAction, createNewDonor } = useDonor();
    const {
        register,
        reset,
        handleSubmit,
        setError,
        formState: { errors }
    } = useForm({ resolver: yupResolver(validationSchema) });

    const onSubmit = (data) => {
        createNewDonor(data)
            .then(handleClose)
            .catch(errors => {
                if(errors && typeof errors == 'object') {
                    Object.entries(errors).forEach(([fieldName, message]) => {
                        setError(fieldName, { type: 'custom', message });
                    })
                }
            });
    }

    React.useEffect(() => {
        if(isOpen){
            reset();
        }
    }, [isOpen]);

    return (
        <Dialog open={isOpen} fullWidth maxWidth="sm">

            <StyledDialogHeader title="Create New Donor">
                <StyledIconButton label="Close" onClick={handleClose}>
                    <Close/>
                </StyledIconButton>
            </StyledDialogHeader>

            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }} component="form">
                    <TextBox
                        label="Name"
                        sx={{ minWidth: "100%" }}
                        error={Boolean(errors.name)}
                        helperText={errors.name?.message ?? ''}
                        inputProps={register('name')}
                    />
                    <TextBox
                        label="Address"
                        sx={{ minWidth: "100%" }}
                        error={Boolean(errors.address)}
                        helperText={errors.address?.message ?? ''}
                        inputProps={register('address')}
                    />
                    <TextBox
                        label="Unique Short Code"
                        sx={{ minWidth: "100%" }}
                        error={Boolean(errors.code)}
                        helperText={errors.code?.message ?? ''}
                        inputProps={register('code')}
                    />  
                </Box>
            </DialogContent>
            <StyledDialogAction>
                <Button onClick={handleClose} variant="outlined">Close</Button>
                <LoadingButton
                    isLoading={apiAction.isLoading}
                    label="Create"
                    onClick={handleSubmit(onSubmit)}
                    loadingIconSize={20}
                />
            </StyledDialogAction>
        </Dialog>
    )
}

export default CreateDonorDialog;