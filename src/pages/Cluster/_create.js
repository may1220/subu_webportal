import React from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { Close } from '@mui/icons-material';
import { Dialog, DialogContent, Button } from "@mui/material";
import { Box } from "@mui/system";
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, LoadingButton, TextBox } from "../../components";
import { useCluster } from "../../features";

const validationSchema = yup.object().shape({
    name: yup.string().required('Name is required'),
});

const CreateClusterDialog = ({ isOpen=false, handleClose }) => {
    const { apiAction, createNewCluster } = useCluster();
    const {
        register,
        reset,
        handleSubmit,
        setError,
        formState: { errors }
    } = useForm({ resolver: yupResolver(validationSchema) });

    const onSubmit = (data) => {
        createNewCluster(data)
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

            <StyledDialogHeader title="Create New Cluster">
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

export default CreateClusterDialog;