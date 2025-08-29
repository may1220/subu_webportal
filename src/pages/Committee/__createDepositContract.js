import { Close } from "@mui/icons-material";
import { Button, Dialog, DialogContent, Divider, Grid, Tooltip, Typography } from "@mui/material";
import { Box } from "@mui/system";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { LoadingButton, RadioButtonGroup, StyledDialogAction, StyledDialogHeader, StyledIconButton, TYDatePicker, TextBox } from "../../components";
import { useCommittee, useDeposit, useMetaData, useNewRows } from "../../features";
import DepositDetailPrintPreview from "../Deposit/_depositDetailPrintPreview";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import dayjs from "dayjs";
import { addCommas, removeNonNumeric } from "../../utils/string";
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { getTotalAmountFromArray } from "../../utils/arrayFunc";

/**
 *
 * @param {String} label
 * @param {String} placeholder
 * @param {String} errorMessage
 * @param {Array} inputProps
 * @returns
 */

// Using TYDatePicker as a form field with controller
const DateField = ({ control, name, label, error, errorMsg }) => {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field: { onChange, onBlur, value } }) => (
                <TYDatePicker
                    label={label}
                    value={value}
                    setDate={(date) => onChange(date)}
                    onBlur={onBlur}
                    error={error}
                    errorMsg={errorMsg}
                    disablePast
                />
            )}
        />
    );
}

const receivedMethods = { CASH: 'Cash', BANK: 'Bank', CHEQUE: 'Cheque' };

const validationSchema = yup.object().shape({
    deposit_amount: yup.string().required('Deposit amount is required').matches(/^[1-9]+/, 'Not enough balance'),
    cash_collection_date: yup.string().required('Cash Collection Date is required'),
    next_deposit_date: yup.string().required('Next Deposit Date is required'),
    received_method: yup.string().required('Deposit received method is required!'),
    subscription_per_member: yup.string().required('Subscription amount per member is required'),
    ref_no: yup.string().when('received_method', (recMethod, schema) => {
        if (recMethod == receivedMethods.BANK || recMethod == receivedMethods.CHEQUE) return schema.required('Reference No is required');
        return schema;
    }),
    transaction_no: yup.string().when('received_method', (recMethod, schema) => {
        if (recMethod == receivedMethods.BANK || recMethod == receivedMethods.CHEQUE) return schema.required('Transaction No is required');
        return schema;
    }),
    bank_name: yup.string().when('received_method', (recMethod, schema) => {
        if (recMethod == receivedMethods.BANK || recMethod == receivedMethods.CHEQUE) return schema.required('Bank Name is required');
        return schema;
    })
});

const defaultDataSchema = {
    committee_id: '',
    office_id: '',
    deposit_amount: '',
    cash_collection_date: '',
    next_deposit_date: '',
    subscription_per_member: '',
    ref_no: '',
    transaction_no: '',
    bank_name: ''
    // amount: '',
}

/**
 * ## Create deposit
 * @param {Boolean} isOpen
 * @param {Function} handleClose
 * @returns 
 */
const CreateDepositContract = (props) => {
    const { addNewRow } = useNewRows();
    const { isOpen, mode, data } = props.dialogProps;
    const [printDialog, setPrintDialog] = useState({ isOpen: false, deposit: null });

    const { createNewDeposit, updateDeposit, apiAction, refreshDialogState, fetchDepositDetailById } = useDeposit();
    const { getCommitteeBalance, getCommitteeActiveMemberCount } = useCommittee();
    const { refreshMetaData } = useMetaData();
    const {
        register,
        handleSubmit,
        setError,
        setValue,
        getValues,
        formState: { errors, isDirty },
        control,
        watch
    } = useForm({
        mode: 'onblur',
        defaultValues: defaultDataSchema,
        resolver: yupResolver(validationSchema),
        values: {
            committee_id: data.committee_id,
            office_id: data.office_id,
            deposit_amount: data.cash_amount,
            cash_collection_date: data?.cash_collection_date ? dayjs(data.cash_collection_date) : '',
            next_deposit_date: data?.next_deposit_date ?? '',
            received_method: data?.received_method ?? null,
            subscription_per_member: data.subscription_per_member ?? 0,
            ref_no: data?.ref_no ?? '',
            transaction_no: data?.transaction_no ?? '',
            bank_name: data?.bank_name ?? ''
        }
    });

    const [cashAccountDetails, SetCashAccountDetails] = React.useState([]);
    const [cash_details, setCashDetails] = React.useState({});
    const [subscripted_member_count, setMemberCount] = React.useState(0);
    const [subscription_amount, setSubAmount] = React.useState(0);
    const [isNotCash, setIsNotCash] = React.useState([receivedMethods.BANK, receivedMethods.CHEQUE].includes(data?.received_method));
    const [total_amount, setTotal] = React.useState(0);
    const deposit_amount = watch('deposit_amount');
    const subscription_per_member = watch('subscription_per_member');

    const openPrintDialog = (deposit) => {
        setPrintDialog(() => ({ isOpen: true, data: { ...deposit, active_member_count: subscripted_member_count } }));
    }

    const closePrintDialog = () => {
        setPrintDialog(() => ({ isOpen: false, deposit: null }));
        handleOnClose();
    }

    const onSubmit = (deposit) => {
        const depositData = {
            ...deposit,
            deposit_amount: parseInt(removeNonNumeric(deposit.deposit_amount)),
            cash_details: JSON.stringify(cash_details)
        }
        if (isDirty) {
            if (mode == 'view') {
                handleOnClose()
            } else if (mode == 'create') {
                createNewDeposit({ ...depositData, amount: subscription_amount }).then((data) => {
                    let id = data._id;
                    addNewRow(id);
                    fetchDepositDetailById(id).then(data => {
                        openPrintDialog(data);
                    });
                }).catch(err => {
                    if (err.data) {
                        Object.entries(err.data).forEach(([fieldName, message]) => {
                            setError(fieldName, { type: 'custom', message });
                        })
                    }
                })
            } else if (mode == 'edit') {
                updateDeposit(data._id, { ...depositData, amount: subscription_amount }).then(() => {
                    handleOnClose()
                });
            }
        } else {
            handleOnClose()
        }

    }

    // handling when close form
    function handleOnClose() {
        props.handleClose();
    }

    React.useEffect(() => {
        refreshMetaData(['donor']);
        getCommitteeActiveMemberCount(data.committee_id).then(count => {
            setMemberCount(count?.active_member_count);
            if (mode === 'edit' && isOpen) {
                setValue('subscription_per_member', data.amount / count?.active_member_count);
                SetCashAccountDetails(data.cash_details);
                setCashDetails(data.cash_details);
                setSubAmount(data.amount);
                setTotal(data.amount + data.cash_amount);
            }
        });
        if (mode == 'create' && isOpen) {
        getCommitteeBalance(data.committee_id).then(balance => {
            setValue("deposit_amount", getTotalAmountFromArray(balance.cash), { shouldValidate: true });
            SetCashAccountDetails(balance?.cash);
            setCashDetails(balance?.cash);
        })
        refreshDialogState();
        }

    }, [isOpen]);

    React.useEffect(() => {
        let total_sub = subscripted_member_count * subscription_per_member;
        setSubAmount(total_sub);
        setTotal(total_sub + deposit_amount);
    }, [subscription_per_member, deposit_amount])

    const handleOnChange = (val) => {
        setValue("deposit_amount", addCommas(removeNonNumeric(val)))
    }

    const onReceiveMethodChange = (val) => {
        setIsNotCash([receivedMethods.BANK, receivedMethods.CHEQUE].includes(val));
    }

    return (
        <>
            <DepositDetailPrintPreview isOpen={printDialog.isOpen} data={printDialog.data} handleClose={closePrintDialog} />
            <Dialog open={isOpen} maxWidth="md">
                <StyledDialogHeader title={mode === 'create' ? "Create New Deposit Contract" : "Edit Deposit Contract"}>
                    <StyledIconButton label="Close" onClick={props.handleClose}>
                        <Close />
                    </StyledIconButton>
                </StyledDialogHeader>
                <DialogContent>
                    <Box
                        sx={{ width: { sm: 250, md: 700, lg: 800 } }}
                        component="form"
                        noValidate
                        autoComplete="off"
                    >
                        <Grid container direaction="row">
                            <Grid item xs={11} md={11} sm={11}>
                                <TextBox
                                    label="Deposit Amount"
                                    defaultValue={0}
                                    sx={{ minWidth: "100%" }}
                                    error={errors?.deposit_amount}
                                    helperText={errors?.deposit_amount?.message}
                                    inputProps={register('deposit_amount')}
                                    disabled={true}
                                    onChange={(e) => handleOnChange(e.target.value)}
                                />
                            </Grid>
                            <Grid item xs={1} md={1} sm={1} sx={{px: "20px", pt: "20px"}}>
                                <Tooltip title={bulletedList("Cash details", cashAccountDetails)} >
                                    <HelpOutlineIcon />
                                </Tooltip>
                            </Grid>
                        </Grid>
                        <Grid container direaction="row">
                            <Grid item xs={6} md={6} sm={6}>
                                <DateField
                                    name={'cash_collection_date'}
                                    control={control}
                                    label={'Cash Collection Date'}
                                    error={!!errors?.cash_collection_date}
                                    errorMsg={errors?.cash_collection_date?.message}
                                />
                            </Grid>
                            <Grid item xs={6} md={6} sm={6}>
                                <DateField
                                    name={'next_deposit_date'}
                                    control={control}
                                    label={'Next Deposit Date'}
                                    error={!!errors?.next_deposit_date}
                                    errorMsg={errors?.next_deposit_date?.message}
                                />
                            </Grid>
                        </Grid>
                        <RadioButtonGroup
                            data={Object.values(receivedMethods)}
                            control={control}
                            name={'received_method'}
                            label={'Received Method'}
                            errorMessage={errors?.received_method?.message}
                            onChange={onReceiveMethodChange}
                        />
                        <Box sx={{ display: isNotCash ? 'inherit' : 'none' }}>
                            <Grid container direaction="row">
                                <Grid item xs={12} md={4} sm={4} sx={{ pr: 2 }}>
                                    <TextBox
                                        label="Ref No"
                                        sx={{ minWidth: "100%" }}
                                        error={errors?.ref_no}
                                        helperText={errors?.ref_no?.message}
                                        inputProps={register('ref_no')}
                                    />
                                </Grid>
                                <Grid item xs={12} md={4} sm={4} sx={{ pr: 2 }}>
                                    <TextBox
                                        label="Transaction No"
                                        sx={{ minWidth: "100%" }}
                                        error={errors?.transaction_no}
                                        helperText={errors?.transaction_no?.message}
                                        inputProps={register('transaction_no')}
                                    />
                                </Grid>
                                <Grid item xs={12} md={4} sm={4} sx={{ pr: 2 }}>
                                    <TextBox
                                        label="Bank Name"
                                        sx={{ minWidth: "100%" }}
                                        error={errors?.bank_name}
                                        helperText={errors?.bank_name?.message}
                                        inputProps={register('bank_name')}
                                    />
                                </Grid>
                            </Grid>
                        </Box>

                        <Grid container direaction="row">
                            <Grid item xs={6} md={6} sm={6} sx={{ pr: 2 }}>
                                <TextBox
                                    label="Active Members"
                                    value={subscripted_member_count}
                                    sx={{ minWidth: "100%" }}
                                    error={errors?.subscripted_member_count}
                                    helperText={errors?.subscripted_member_count?.message}
                                    inputProps={register('subscripted_member_count')}
                                    disabled={true}
                                />
                            </Grid>
                            <Grid item xs={6} md={6} sm={6}>
                                <TextBox
                                    label="Subscription Fees For Each Member"
                                    sx={{ minWidth: "100%" }}
                                    error={errors?.subscription_per_member}
                                    helperText={errors?.subscription_per_member?.message}
                                    inputProps={register('subscription_per_member')}
                                />
                            </Grid>
                        </Grid>
                        <LabeledText label={'Member Subscription Fee'} value={subscription_amount} />
                        <LabeledText label={'Deposit Fee'} value={deposit_amount} />
                        <TotalAmountLabeledText label={'Total Amount'} value={total_amount} />
                    </Box>
                </DialogContent>
                <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                    <Button onClick={props.handleClose} variant="outlined">Cancel</Button>
                    <LoadingButton
                        isLoading={apiAction.isLoading}
                        label="Next"
                        disabled={getValues()["deposit_amount"] <= 0 || !isDirty}
                        onClick={handleSubmit(onSubmit)}
                        loadingIconSize={20}
                    />
                </StyledDialogAction>
            </Dialog>
        </>
    )
}

export default CreateDepositContract;

const LabeledText = ({ label, value }) => {
    return (
        <Grid container direaction="row" sx={{ mt: 2, px: 2 }}>
            <Grid item xs={6} md={6} sm={6}>
                <Typography variant='caption'>{label}</Typography>
            </Grid>
            <Grid item xs={6} md={6} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Typography variant='body1' sx={{ m: 0 }}>{`${value} MMK`}</Typography>
            </Grid>
        </Grid>
    );
}

const TotalAmountLabeledText = ({ label, value }) => {

    return (
        <Grid>
            <Divider sx={{ pt: 4, borderColor: 'rgba(0, 0, 0, 0.5)', mx: 2 }} />
            <Grid container direaction="row" sx={{ mt: 4, px: 2 }}>
                <Grid item xs={6} md={6} sm={6}>
                    <Typography variant='h5'>{label}</Typography>
                </Grid>
                <Grid item xs={6} md={6} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Typography variant='h5' sx={{ m: 0 }}>{`${value} MMK`}</Typography>
                </Grid>
            </Grid>
        </Grid>
    )
}

const bulletedList = (title, data) => {
    return (
        <Typography>
            <strong>{title}</strong>
            <ul>
                {data.map((item, i) => (
                    <li key={i}>{item.donor_name} - {item.amount}</li>
                ))}
            </ul>
        </Typography>
    )
}