import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogContent, Divider, TextField, Typography } from "@mui/material";
import { Delete, Close, MoreVert } from "@mui/icons-material";
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, LoadingButton, TextBox, Dropdown } from '../../components';
import { useCommittee, useInvoice, useMember, useProductCatalog, useProductCategory, useThemeSetting } from "../../features";
import { useForm } from "react-hook-form";
import { useNoti } from "../../providers";
import AddIcon from '@mui/icons-material/Add';
import Switcher from "../../components/Switch/Switcher";


/**
 * 
 * @param {String} committeeId 
 * @param {Boolean} isOpen
 * @param {Function} handleClose
 * @returns 
 */


const CreateInvoiceDialog = (props) => {
    const { isOpen, data } = props.dialogProps;
    const shop_id = data?.shop_id;
    const settlement_id = data?.settlement_id;
    const { mode } = useThemeSetting();
    const { getAllProductCategoryList, productCategory, } = useProductCategory();
    const { getProductCatalogList, categoryFilter, getProductCatalogListByCategory } = useProductCatalog();
    const { createInvoices, apiAction, refreshDialogState } = useInvoice();
    const { members, fetchMemberListByCommitteeId } = useMember();
    const {getCommitteeDetail} = useCommittee();

    const {
        control,
        register,
        handleSubmit,
        // getValues,
        reset,
        setValue,
        setError,
        formState: { errors }
    } = useForm();
    const { showNoti } = useNoti();

    const [committeeInfo, setCommitteeInfo] = React.useState({});
    const [catalogs, setCatalogs] = useState([]);
    const [memberValue, setMemberValue] = useState({ member_name: '', member_ph: '', committee_name: '' });
    const handleMemberIdChange = (event) => {
        const memberId = event.target.value;
        const selectedMember = members?.filter((m) => m.member_id === memberId) ?? '';
        if (selectedMember) {
            setMemberValue({
                member_name: selectedMember[0]?.mm_name ?? '',
                member_ph: selectedMember[0]?.phone_no ?? '',
                committee_name: selectedMember[0]?.committee.mm_committee_name ?? ''
            });
        }
    };

    const [formValues, setFormValues] = useState([{ categoryId: '', productList: '', unitPrice: '', unit: '', qty: '', amount: '' }]);
    const handleChange = (i, e) => {
        const newFormValues = [...formValues];
        newFormValues[i][e.target.name] = e.target.value;
        if (e.target.name === 'unitPrice' || e.target.name === 'qty') {
            newFormValues[i]['amount'] = Math.round(newFormValues[i]['unitPrice'] * newFormValues[i]['qty']);
        }
        setFormValues(newFormValues);
        setValue('product_list_data', newFormValues ? newFormValues : null, { shouldValidate: false });
    };

    const addFormFields = () => {
        setFormValues([...formValues, { categoryId: '', productList: '', unitPrice: '', unit: '', qty: '', amount: '' }]);
    };

    const removeFormFields = (i) => {
        const newFormValues = [...formValues];
        newFormValues.splice(i, 1);
        setFormValues(newFormValues);
    };

    const fetchCataloglist = (category_id) => {
        getProductCatalogListByCategory(category_id, null, committeeInfo?.township?.cluster_id).then(data => {
            setCatalogs(data || []);
        });
    }

    const handleOptionsOpen = (e, index)=> {
        const newFormValues = [...formValues];
        let category_id = newFormValues[index]['categoryId'];
        if(category_id){
            fetchCataloglist(category_id);
        } else {
            setCatalogs([]);
        }
    }

    const handleCategorySelected = (value, index) => {
        const category = productCategory.filter(val => val.en_name == value)[0] ?? null;
        const newFormValues = [...formValues];
        newFormValues[index]['categoryId'] = category?._id;
        setFormValues(newFormValues);
        // changeCategoryFilter(category?._id);
        if (category?._id) {
            fetchCataloglist(category._id)
        }
    }

    const handleCatalogSelected = (value, index) => {
        const catalog = catalogs?.filter(val => val.product_name == value)[0] ?? null;
        const newFormValues = [...formValues];

        if(catalog) {
            newFormValues[index]['productList'] = catalog?._id;
            newFormValues[index]['unit'] = catalog?.unit;

            // Check if the product is discounted and calculate the unit price accordingly
            if(catalog?.is_discounted && catalog?.discount_amount) {
                newFormValues[index]['unitPrice'] = Number(catalog?.price) - Number(catalog?.discount_amount);
            } else {
                newFormValues[index]['unitPrice'] = Number(catalog?.price);
            }

            newFormValues[index]['qty'] = newFormValues[index]['qty'] ? newFormValues[index]['qty'] : 1;
    
            newFormValues[index]['amount'] = newFormValues[index]['qty'] && newFormValues[index]['unitPrice']
                                        ? newFormValues[index]['unitPrice'] * newFormValues[index]['qty']
                                        : newFormValues[index]['unitPrice']
        }

        setFormValues(newFormValues);
    }

    const total_amount = formValues?.reduce((sum, item) => sum + item.amount, 0);

    const onSubmit = (value) => {
        const sentData = {
            ...value,
            shop_id,
            total_amount,
            settlement_id,
            product_list_data: JSON.stringify(formValues),
            discount: value?.discount ? value?.discount : false,
        }
        createInvoices(sentData).then(() => {
            props.handleClose();
            showNoti('New Invoice is created successfully!', 'success');
            props.onCreateSuccess();
        }).catch(err => {
            if (err.data) {
                Object.entries(err.data).forEach(([fieldName, message]) => {
                    setError(fieldName, { type: 'custom', message });
                })
            }
        })
    }

    useEffect(() => {
        if (isOpen) {
            reset();
            refreshDialogState();
            fetchMemberListByCommitteeId(data.committee_id);
        }
    }, [isOpen]);

    useEffect(() => {
        getAllProductCategoryList();
        getProductCatalogList('settlement', "",  committeeInfo?.township?.cluster_id)
    }, [categoryFilter]);

    useEffect(() => {
        getCommitteeDetail(data?.committee_id).then(data => {
            setCommitteeInfo(data);
        });
    }, [])

    return (
        <Dialog open={isOpen} fullWidth maxWidth='md'>

            <StyledDialogHeader title='Create Invoice'>
                <StyledIconButton label={'Close'} onClick={() => props.handleClose()}>
                    <Close />
                </StyledIconButton>
            </StyledDialogHeader>

            <DialogContent>

                <Box>
                    {/* <Typography variant="h5">Discount</Typography> */}
                    <Switcher name="discount" control={control} label="is Discount?" />
                </Box>
                {/* member info section */}
                <Box>
                    <Typography variant="h5">Billing To</Typography>
                    <Box style={{ padding: '0px', flexDirection: 'column' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', }}>
                            <TextBox
                                label="Member ID"
                                name="member_id"
                                type="number"
                                sx={{ maxWidth: '20%' }}
                                error={Boolean(errors.member_id)}
                                helperText={errors.member_id?.message ?? ''}
                                inputProps={register('member_id')}
                                {
                                ...register('member_id', {
                                    required: 'Member ID is required',
                                })
                                }
                                onChange={handleMemberIdChange}
                            />
                            <TextBox
                                label="Member Name"
                                name="memberName"
                                value={memberValue.member_name || ''}
                                readOnly={true}
                            />
                            <TextBox
                                label="Contact Number"
                                name="contactNumber"
                                type="number"
                                value={memberValue.member_ph || ''}
                                readOnly={true}
                            />
                            <TextBox
                                label="Committee Name"
                                name="committeeName"
                                value={memberValue.committee_name || ''}
                                readOnly={true}
                            />
                        </Box>
                    </Box>
                    <Divider orientation="horizontal" variant="fullWidth" sx={{ borderBottom: '1px dotted #ccc' }} />
                </Box>


                {/* add new items section */}
                <Box>
                    <Typography variant="h5">Items</Typography>
                    {formValues.map((element, index) => (
                        <Box key={index} style={{ padding: '0px', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Dropdown
                                    iniValue={
                                        element.categoryEnName ? element.categoryEnName : null
                                    }
                                    dataSource={productCategory.map(category => category.en_name)}
                                    placeholder="Select Category"
                                    selectedOption={(value) => handleCategorySelected(value, index)}
                                    sx={{ minWidth: 200 }}
                                />
                                <Dropdown
                                    iniValue={
                                        element.productName ? element.productName : null
                                    }
                                    dataSource={catalogs?.map(catalog => catalog?.product_name) || []}
                                    placeholder="Select Product Name"
                                    selectedOption={(value) => handleCatalogSelected(value, index)}
                                    sx={{ minWidth: 200 }}
                                    onOpen= {(e) => handleOptionsOpen(e, index)}
                                />
                                <TextBox
                                    label="Unit"
                                    name="unit"
                                    readOnly={true}
                                    // sx={{ minWidth: 50 }}
                                    value={element.unit || ''}
                                // onChange={(e) => handleChange(index, e)}
                                />
                                <TextBox
                                    label="Unit Price"
                                    name="unitPrice"
                                    type="number"
                                    sx={{ minWidth: 100 }}
                                    value={element.unitPrice || ''}
                                    onChange={(e) => handleChange(index, e)}
                                />
                                <TextBox
                                    label="Qty"
                                    name="qty"
                                    sx={{ maxWidth: 70 }}
                                    type="number"
                                    value={element.qty || ''}
                                    onChange={(e) => handleChange(index, e)}
                                />
                                <TextBox
                                    label="Amount"
                                    name="amount"
                                    value={element.amount || ''}
                                    readOnly={true}
                                />

                                <StyledIconButton label={index ? 'Delete' : ''} onClick={() => index ? removeFormFields(index) : null}>
                                    {
                                        index ? <Delete /> : <MoreVert />
                                    }
                                </StyledIconButton>
                            </Box>
                        </Box>
                    ))}

                    <Button variant="text" color="primary" onClick={addFormFields}>
                        <AddIcon sx={{ mr: 2 }} /> Add New Invoice Line
                    </Button>

                    <Divider orientation="horizontal" variant="fullWidth" sx={{ borderBottom: '1px dotted #ccc' }} />
                </Box>

                {/* description and total amount section */}
                <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                    <Box style={{ width: '70%' }}>
                        <TextField
                            name="description"
                            inputProps={register('description')}
                            placeholder="Write a description to the recipient..."
                            multiline
                            rows={3}
                            variant="outlined"
                            fullWidth
                        />
                    </Box>
                    <Box style={{ width: '30%', flexDirection: 'column', display: 'flex', justifyContent: 'center', background: mode === 'dark' ? '#2c313a' : '#F7F7F8', margin: '10px', borderRadius: '5px', padding: '15px' }}>
                        <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="h6">Net Total:</Typography>
                            <Typography variant="h6">{total_amount} MMK</Typography>
                        </Box>
                        <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="h5">Total:</Typography>
                            <Typography variant="h5">{total_amount} MMK</Typography>
                        </Box>
                    </Box>
                </Box>
            </DialogContent>

            <StyledDialogAction
                isError={apiAction.isError}
                errMsg={apiAction.errorMessage}
            >
                <Button variant="outlined" onClick={props.handleClose}>Cancel</Button>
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

export default CreateInvoiceDialog;
