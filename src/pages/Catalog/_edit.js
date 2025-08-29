import React from 'react';
import { useForm } from "react-hook-form";
import { Button, Box, InputAdornment } from '@mui/material';
import { Dialog, DialogContent } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useProductCatalog } from '../../features';
import { LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from '../../components';

/**
 * 
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */


const EditProductCatalogDialog = (props) => {
    const catalog = props.selected;
    const { refreshDialogState, updateProductCatalog, apiAction } = useProductCatalog();


    const {
        register,
        handleSubmit,
        formState: { errors, isDirty },
        // setValue,
        setError,
        reset,
    } = useForm();


    const product_code = catalog?.product_code;
    const matches = product_code?.match(/([A-Za-z]+)([0-9]+)/);
    const code = matches?.[1]
    const code_number = matches?.[2];

    const onSubmit = (data) => {
        const submitData = {
            ...data,
            _id: catalog._id,
            unit : data?.unit?.toLowerCase()
        }

        updateProductCatalog(submitData).then(() => {
            props.handleClose();
        }).catch(err => {
            if (err.data) {
                Object.entries(err.data).forEach(([fieldName, message]) => {
                    setError(fieldName, { type: 'custom', message });
                })
            }
        })
    }
    React.useEffect(() => {
        if (props.isOpen) {
            reset();
            refreshDialogState();
        }
    }, [props.isOpen])
    return (
        <Dialog open={props.isOpen}>
            <StyledDialogHeader title="Edit Product List">
                <StyledIconButton label="Close" onClick={props.handleClose}>
                    <CloseIcon />
                </StyledIconButton>
            </StyledDialogHeader>
            <DialogContent sx={{ width: { xs: 300, sm: 300, md: 500, lg: 550 } }}>
                <Box
                    sx={{ width: "100%" }}
                    component="form"
                    noValidate
                    autoComplete="off"
                >
                    <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '3fr 1fr' }, gap: '10px' }}>
                        <TextBox
                            label="Category"
                            defaultValue={catalog?.category_mm_name}
                            InputProps={{
                                readOnly: true,
                            }}
                        />
                        <Box>
                            <TextBox
                                label="Product Code"
                                sx={{ minWidth: "100%" }}
                                defaultValue={code}
                                inputProps={{
                                    readOnly: true,
                                }}
                                InputProps={{
                                    endAdornment: <InputAdornment position="end">{code_number}
                                    </InputAdornment>,
                                }}
                            />
                        </Box>
                    </Box>
                    <TextBox
                        label="Product Name"
                        sx={{ minWidth: "100%" }}
                        defaultValue={catalog?.product_name}
                        error={Boolean(errors.product_name)}
                        helperText={errors.product_name?.message ?? ''}
                        inputProps={register('product_name')}
                        {
                        ...register('product_name', {
                            required: 'Product name is required'
                        })
                        }
                    />
                    <TextBox
                        label="Company Name"
                        sx={{ minWidth: "100%" }}
                        defaultValue={catalog?.manufacture}
                        error={Boolean(errors.manufacture)}
                        helperText={errors.manufacture?.message ?? ''}
                        inputProps={register('manufacture')}
                        {
                        ...register('manufacture', {
                            required: 'Company name is required'
                        })
                        }
                    />

                    <TextBox
                        label="Unit"
                        sx={{ minWidth: "100%" }}
                        defaultValue={catalog?.unit}
                        error={Boolean(errors.unit)}
                        helperText={errors.unit?.message ?? ''}
                        inputProps={register('unit')}
                        {
                        ...register('unit', {
                            required: 'Unit is required'
                        })
                        }
                    />

                </Box>
            </DialogContent>
            <StyledDialogAction>
                <Button variant='outlined' onClick={props.handleClose}>Close</Button>
                <LoadingButton
                    isLoading={apiAction.isLoading}
                    label="Submit"
                    disabled={!isDirty}
                    onClick={handleSubmit(onSubmit)}
                    loadingIconSize={20}
                />
            </StyledDialogAction>
        </Dialog>
    )
};
export default EditProductCatalogDialog;
