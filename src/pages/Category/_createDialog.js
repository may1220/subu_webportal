import React, { useEffect } from 'react';
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Box, Button, Dialog, DialogContent } from '@mui/material';
import { LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from '../../components'
import { Close } from '@mui/icons-material'
import { Controller, useForm } from 'react-hook-form'
import { useProductCategory, useUser } from '../../features';
import { useNoti } from '../../providers';

const schema = yup.object().shape({
    prefix: yup.string().required("Prefix is required").matches(/^[A-Za-z]+$/, "Prefix can only contain letter"),
    mm_name: yup.string().required("Category mm name is required"),
    en_name: yup.string().required("Category en name is required"),
    sequence_number: yup.string().required("Sequence number is required"),
});

function CreateProductCategoryDialog(props) {
    const mode = props.mode || 'create';
    const category_id = props.category_id || null;

    const { hasPermission } = useUser();
    const {
        apiAction, createProductCategory,
        updateProductCategory, refreshDialogState
    } = useProductCategory();

    const { showNoti } = useNoti();


    const {
        control,
        // register,
        handleSubmit,
        setError,
        reset,
        // clearErrors,
        // setValue,
        formState: { errors, isDirty },
    } = useForm({
        resolver: yupResolver(schema),
    });

    useEffect(() => {
        reset();
        refreshDialogState();
    }, []);

    const handleOnEdit = async (data) => {
        let updateData = { ...data };

        if (!updateData._id) {
            updateData._id = category_id;
        }

        updateProductCategory(updateData).then(data => {
            if (data?.message === "success") {
                showNoti("Category updated successfully", "success");
                //   navigate('/product-categories');
                props.handleClose(updateData);
            }
        })
    };

    const onSubmit = (data) => {
        let category_data = {
            prefix: data?.prefix ? data?.prefix : null,
            mm_name: data?.mm_name ? data?.mm_name : null,
            en_name: data?.en_name ? data?.en_name : null,
            sequence_number: data?.sequence_number ? data?.sequence_number : null,
        };

        if (mode === "create" && hasPermission("createProductCategory")) {
            createProductCategory(data)
                .then((res) => {
                    props.onCreateSuccess(res)
                    props.handleClose()
                })
                .catch((err) => {
                    if (err.data) {
                        Object.entries(err.data).forEach(([fieldName, message]) => {
                            setError(fieldName, { type: "custom", message });
                        });
                    }
                });
        } else if (mode === "edit" && hasPermission("editProductCategory")) {
            handleOnEdit(category_data);
        } else {
            props.handleClose()
        }
    };

    return (
        <Dialog open={props.isOpen} maxWidth="100%">
            <StyledDialogHeader title="Create New Category">
                <StyledIconButton label="Close" onClick={props.handleClose}>
                    <Close />
                </StyledIconButton>
            </StyledDialogHeader>
            <DialogContent>
                <Box
                    sx={{ width: { sm: 250, md: 500, lg: 600 } }}
                    component="form"
                    noValidate
                    autoComplete="off"
                >
                    <TextBoxField
                        name={'prefix'} control={control} label="Prefix"
                        placeholder="Type prefix"
                        errMsg={errors.prefix?.message || ""}
                        onChange={(event) => {
                            const value = event.target.value.toUpperCase();
                            // event.target.value = value;
                            return value.trim();
                        }}
                    />
                    <TextBoxField
                        name={'mm_name'} control={control} label="MM Name"
                        placeholder="Type category mm name"
                        errMsg={errors.mm_name?.message || ""}
                    />
                    <TextBoxField
                        name={'en_name'} control={control} label="EN Name"
                        placeholder="Type category en name"
                        errMsg={errors.en_name?.message || ""}
                    />
                    <TextBoxField
                        name={'sequence_number'} control={control} label="Sequence Number"
                        placeholder="Type the sequence number" type="number"
                        errMsg={errors.sequence_number?.message || ""}
                    />
                </Box>
            </DialogContent>
            <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                <Button onClick={props.handleClose} variant="outlined">Cancel</Button>
                <LoadingButton
                    isLoading={apiAction.isLoading}
                    label="Create"
                    onClick={handleSubmit(onSubmit)}
                    loadingIconSize={20}
                    disabled={!isDirty}
                />
            </StyledDialogAction>
        </Dialog>
    )
}

export default CreateProductCategoryDialog

/**
 *
 * @param {String} name
 * @param {Function} control
 * @param {String} label
 * @param {String} placeholder
 * @param {String} errMsg
 * @param {Array} inputProps
 * @returns
 */
const TextBoxField = (props) => {
    return (
        <Controller
            name={props.name}
            control={props.control}
            render={({ field: { onChange, value } }) => (
                <TextBox
                    {...props}
                    value={value} onChange={(e) => {
                        props.onChange ? 
                            onChange(props.onChange(e)) 
                        : 
                            onChange(e)
                    }}
                    errMsg={props.errMsg}
                    placeholder={props.placeholder}
                    label={props.label}
                />
            )}
        />
    )
}