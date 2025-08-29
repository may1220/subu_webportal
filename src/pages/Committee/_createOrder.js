import { Button, Dialog, DialogContent, TextField, Box } from '@mui/material';
import React, {useState} from 'react';
import { Dropdown, LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TYDatePicker } from '../../components';
import { Close } from "@mui/icons-material";
import { useSettlement, useShop, useUser } from '../../features';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

/**
 * 
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */
const CreateOrderDialog = (props) => {
    
    const { userData } = useUser();
    const { shops, getShopListByFilter} = useShop();
    const { createNewOrder, refreshDialogState, apiAction: settlementApiAction } = useSettlement();
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        setError,
        reset
    } = useForm();

    const [orderDate, setOrderDate] = useState(null);

    const onSubmit = (data) => {
        setOrderDate(null);
        const sentData = {
              ...data,
              office_id: userData?.office_id,
              committee_id: props.committeeId,
        }
        createNewOrder(sentData).then(() => {
            props.onClose();
            props.onCreateSuccess();
        }).catch(err => {
              if (err.data) {
                    Object.entries(err.data).forEach(([fieldName, message]) => {
                          setError(fieldName, { type: 'custom', message });
                    })
              }
        })
    }

    const onOrderDateChange = (date) => {
        setValue('order_date', date, { shouldValidate: true });
        setOrderDate(date);
  }

    useEffect(() => {
        if (props.open) {
            reset();
            refreshDialogState();
            getShopListByFilter('partner');
        }
    }, [props.open]);

    const handleShopSelected = (shop_name) => {
        const shop = shops.filter(val => val.en_name == shop_name)[0] ?? null;
        setValue('shop_id', shop ? shop._id : null, { shouldValidate: false });
    }

    return (
        <Dialog open={props.open} maxWidth="100%">
            <StyledDialogHeader title="Create New Order">
                <StyledIconButton label="Close" onClick={props.onClose}>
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
                    <Dropdown
                        dataSource={shops?.map(shop => shop.en_name)}
                        placeholder="Select shop"
                        selectedOption={handleShopSelected}
                        errMsg={errors.shop_id?.message}
                    />
                    <TextField
                        sx={{ display: 'none' }}
                        {
                        ...register('shop_id', {
                            required: 'Shop name is required'
                        })
                        }
                    />

                    <TYDatePicker
                        fullWidth={true}
                        label={"Order Date"}
                        value={orderDate}
                        setDate={onOrderDateChange}
                        error={errors.order_date?.message ?? ''}
                        errorMsg={errors.order_date?.message ?? ''}
                    />

                    <TextField
                        sx={{ display: 'none' }}
                        {...register('order_date', { required: ' Order date is required' })} />

                </Box>
            </DialogContent>
            <StyledDialogAction isError={settlementApiAction.isError} errMsg={settlementApiAction.errorMessage} >
                <Button onClick={props.onClose} variant="outlined">Cancel</Button>
                <LoadingButton
                     isLoading={settlementApiAction.isLoading}
                    label="Submit"
                    onClick={handleSubmit(onSubmit)}
                    loadingIconSize={20}
                />
            </StyledDialogAction>
        </Dialog>
    )
};
export default CreateOrderDialog;
