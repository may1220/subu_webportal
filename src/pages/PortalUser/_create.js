import { Button, Dialog, DialogContent, TextField } from "@mui/material";
import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Dropdown, LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from "../../components";
import { useCluster, useMetaData, useNewRows, usePortalUser } from "../../features";
import ApiRequest from "../../utils/apiRequest";
import { API_URL } from '../../configs/_api';
import { Close } from "@mui/icons-material";
import PasswordField from "../../components/Inputs/PasswordField";

/**
 * ## Portal create dialog form
 * @param {Boolean} isOpen - if true, dialog is shown
 * @param {Function} handleClose - Callback function to close the dialog
 */
const CreatePortalUser = (props) => {
    const { clusters, fetchClusterList} = useCluster();
    const { addPortalUser, apiAction, refreshDialogState } = usePortalUser();
    const { officeMeta, refreshMetaData } = useMetaData();
    const { addNewRow } = useNewRows();
    const [roles, setRoles] = useState([]);
    const [showPassword, setShowPassword] = React.useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
    const [ecoOwner, setEcoOwner] = useState(false);
    const {
        register,
        handleSubmit,
        getValues,
        reset,
        setValue,
        setError,
        formState: { errors }
    } = useForm();

    useEffect(() => {
        ApiRequest.get(API_URL.Role).then(res => {
            setRoles(res.data.data);
        })
            .catch(err => {
                console.error(err);
            });
    }, []);

    useEffect(() => {
        if(props.isOpen){
            reset();
            setEcoOwner(false);
            refreshDialogState();
            refreshMetaData(['office'])
            fetchClusterList();
        }
    }, [props.isOpen]);

    const onSubmit = (data) => {
        addPortalUser(data).then((id) => {
            addNewRow(id);
            props.handleClose();
        }).catch(err => {
            if (err.data) {
                Object.entries(err.data).forEach(([fieldName, message]) => {
                    setError(fieldName, { type: 'custom', message });
                })
            }
        });
    }

   

    const [ officeData , setOfficeData] = useState();

    const handleRoleSelected = (role_name) => {
        const role = roles.filter(val => val.name == role_name)[0] ?? null;
        setValue('role_id', role ? role._id : null, { shouldValidate: false });
        setOfficeData(
            (role?.name === "Admin" ||
             role?.name === "Finance(Head Office)" ||
             role?.name === "Customer Service (Head Office)" ||
             role?.name === "Donor" ||
             role?.name === "Editor" ||
             role?.name === "Read Only" || role?.name === "E-Commerce Admin")
              ? officeMeta.filter(val => val.is_head === true)
              : officeMeta.filter(val => val.is_head === false)
          );
        if(role?.name === "E-Commerce Cluster Owner"){
            setEcoOwner(true);
        }else{
            setEcoOwner(false);
        }
    }

    const handleClusterSelected = (cluster_name) => {
        const cluster = clusters.filter(val => val.name == cluster_name)[0] ?? null;
        setValue('cluster_id', cluster ? cluster._id : null, { shouldValidate: false });
    }

    const handleOfficeSelected = (office_name) => {
        const office = officeData?.filter(val => val.label == office_name)[0] ?? null;
        setValue('office_id', office ? office.id : null, { shouldValidate: false });
    }

    return (
        <Dialog open={props.isOpen} maxWidth="100%">
            <StyledDialogHeader title="Create New Portal User">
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
                    <TextBox
                        label="Name"
                        sx={{ minWidth: "100%" }}
                        error={Boolean(errors.name)}
                        helperText={errors.name?.message ?? ''}
                        inputProps={register('name')}
                        {
                        ...register('name', {
                            required: 'Name is required',
                            pattern: {
                                value: /^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u,
                                message: 'Insert only normal character'
                            }
                        })
                        }
                    />

                    <TextBox
                        label="Email address"
                        type="email"
                        sx={{ minWidth: "100%" }}
                        error={Boolean(errors.email)}
                        helperText={errors.email?.message ?? ''}
                        inputProps={register('email')}
                        {
                        ...register('email', {
                            required: 'Email address is required',
                            pattern: {
                                value: /\S+@\S+\.\S+/,
                                message: "Does not match email format."
                            }
                        })
                        }
                    />
                    <Dropdown
                        dataSource={roles.map(role => role.name)}
                        placeholder="Select role name"
                        selectedOption={handleRoleSelected}
                        errMsg={errors.role_id?.message}
                    />

                    {
                        /**
                         * Hidden 
                         */
                    }
                    <TextField
                        sx={{ display: 'none' }}
                        {
                        ...register('role_id', {
                            required: 'Role name is required'
                        })
                        }
                    />

                    {
                        ecoOwner == true ?
                         <Dropdown
                            dataSource={clusters.map(cluster => cluster.name)}
                            placeholder="Select Cluster"
                            selectedOption={handleClusterSelected}
                            errMsg={errors?.cluster_id?.message}
                        /> : null
                    }

                    {
                        /**
                         * Hidden
                         */
                    }
                    <TextField
                        sx={{ display: 'none' }}
                        {
                        ...register('cluster_id', {
                            required: ecoOwner ? 'Cluster is required' : false // Make it conditionally required
                        })
                        }
                    />
                   

                    <Dropdown
                        dataSource={officeData?.map(office => office.label)}
                        placeholder="Select office"
                        selectedOption={handleOfficeSelected}
                        errMsg={errors.office_id?.message}
                    />

                    {
                        /**
                         * Hidden
                         */
                    }
                    <TextField
                        sx={{ display: 'none' }}
                        {
                        ...register('office_id', {
                            required: 'Office location is required'
                        })
                        }
                    />
                    <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '1fr 1fr' }, gap: '10px' }}>

                        <PasswordField
                            label="Password"
                            sx={{ minWidth: "100%" }}
                            size="small"
                            type={showPassword ? 'text' : 'password'}
                            error={Boolean(errors.password)}
                            helperText={errors.password?.message ?? ''}
                            inputProps={register('password')}
                            {
                            ...register('password', {
                                required: 'Password is required',
                                pattern: {
                                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9_]).{6,}$/,
                                    message: 'Password must be at least 6 chars long and contain at least one special character, digit, upper and lower case character'
                                }
                            })
                            }
                            showPassword={showPassword}
                            setShowPassword={setShowPassword}
                        />
                        <PasswordField
                            label="Confirm password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            sx={{ minWidth: "100%" }}
                            error={Boolean(errors.confirm_password)}
                            helperText={errors.confirm_password?.message ?? ''}
                            size="small"
                            inputProps={register('confirm_password')}
                            {
                            ...register('confirm_password', {
                                required: 'Confirm password is required',
                                pattern: {
                                    value: '',
                                    message: ''
                                },
                                validate: {
                                    isSameWithPin: (value) => value == getValues('password') ? true : 'Password does not match'
                                }
                            })
                            }
                            showPassword={showConfirmPassword}
                            setShowPassword={setShowConfirmPassword}
                        />
                    </Box>
                </Box>
            </DialogContent>
            <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                <Button onClick={props.handleClose} variant="outlined">Cancel</Button>
                <LoadingButton
                    isLoading={apiAction.isLoading}
                    label="Submit"
                    onClick={handleSubmit(onSubmit)}
                    loadingIconSize={20}
                />
            </StyledDialogAction>
        </Dialog>
    )
}

export default CreatePortalUser;