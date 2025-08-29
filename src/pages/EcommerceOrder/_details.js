import React, { useState } from "react";
import { Box, Button, Typography, Divider, TextField, Stack } from "@mui/material";
import {
    Dropdown,
    RadioButtonGroup,
    LoadingButton,
    SessionBox,
    SessionBoxContent,
    SessionBoxHeader,
    StyledIconButton,
    TextBox
} from "../../components";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
    useEcommerceOrder,
    useProductCatalog,
    useProductCategory,
    useThemeSetting,
    useUser
} from "../../features";
import { useNoti } from "../../providers";
import AddIcon from '@mui/icons-material/Add';
import { Delete, 
    // MoreVert 
} from "@mui/icons-material";
import StatusMenu from "../../components/Menu/StatusMenu";
import { formatVal } from "../../utils/string";

const schema = yup.object().shape({
    address: yup.string().required("Address is required"),
    delivery_fees: yup.string().required("Delivery fees is required"),
});

const paymentMethod = { CASH: 'Cash', MOBILE: 'Mobile Money Payment' };

const EcommerceOrderPage = () => {
    const navigate = useNavigate();
    const { order_id } = useParams();
    const [data, setData] = useState(null)

    const { hasPermission } = useUser()
    const { getEcommerceOrderDetail, apiAction, updateEcommerceOrder, refreshDialogState } = useEcommerceOrder();
    const { getAllProductCategoryList, productCategory, } = useProductCategory();
    const { getProductCatalogList, 
        // changeCategoryFilter, 
        // productCatalog,
         categoryFilter, getProductCatalogListByCategory } = useProductCatalog();
    const { mode: theme } = useThemeSetting();
    const { showNoti } = useNoti();

    const { state: { productList } } = useLocation();

    const defaultProduct = {
        categoryEnName: "",
        categoryId: "",
        categoryMMName: "",
        productId: "",
        productName: "",
        qty: 0,
        totalPrice: 0,
        unit: "",
        unitPrice: 0,
    };

    const [formValues, setFormValues] = useState(
        productList.map(product => ({
            ...defaultProduct,
            ...product
        }))
    );

    const [payment, setPayment] = useState(null);
    // const [deliveryFees, setDeliveryFees] = useState(0);
    // const [address, setAddress] = useState("");
    const [description, setDescription] = useState("");

    const [refreshFlag, setRefreshFlag] = useState(false);

    const [catalogs, setCatalogs] = useState([]);

    // const [inStock, setInStockl] = useState(0);



    React.useEffect(() => {
        getEcommerceOrderDetail(order_id).then(order => {
            const initializeFormValues = order?.product_list_data?.map(product => ({
                ...defaultProduct,
                ...product
            }));
            setFormValues(initializeFormValues);
            setData(order);
            setPayment(order?.payment_method);
            setDescription(order?.description)
        }).catch(errMsg => {
            showNoti(errMsg, 'error');
        });
    }, [order_id, refreshFlag]);

    const onPaymentMethodChange = (val) => {
        setPayment(val);
    }


    const handleDescription = (val) => {
        setDescription(val);
    }

    const dataSchema = {
        address: data?.address ?? '',
        delivery_fees: data?.delivery_fees ?? ''
    };

    const {
        register,
        // setError, 
        handleSubmit,
        // reset, 
        setValue,
        // formState: { errors, isDirty },
        formState: { errors },
        control,
        watch
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: dataSchema,
        values: dataSchema
    });


    const handleChange = (i, e) => {
        const newFormValues = [...formValues];
        newFormValues[i][e.target.name] = e.target.value;
        if (e.target.name === 'unitPrice' || e.target.name === 'qty') {
            newFormValues[i]['totalPrice'] = Math.round(newFormValues[i]['unitPrice'] * newFormValues[i]['qty']);
        }
        setFormValues(newFormValues);
        setValue('product_list_data', newFormValues ? newFormValues : null, { shouldValidate: false });
    };

    const addFormFields = () => {
        setFormValues([...formValues, { categoryId: '', productId: '', unitPrice: '', unit: '', qty: '', totalPrice: '' }]);
    };

    const removeFormFields = (i) => {
        const newFormValues = formValues.filter((_, index) => index !== i);
        setFormValues(newFormValues)
    };

    const fetchCataloglist = (category_id) => {
        getProductCatalogListByCategory(category_id, 'e-commerce', data?.cluster_id).then(data => {
            setCatalogs(data || []);
        });
    }

    const handleCategorySelected = (value, index) => {
        const category = productCategory.filter(val => val.en_name == value)[0] ?? null;
        const newFormValues = [...formValues];
        newFormValues[index]['categoryId'] = category?._id;
        newFormValues[index]['categoryEnName'] = category?.en_name;
        setFormValues(newFormValues);
        // changeCategoryFilter(category?._id);
        if(category?._id){
            fetchCataloglist(category._id);
        }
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

    const handleCatalogSelected = (value, index) => {
        // const catalog = productCatalog.filter(val => val.product_name == value)[0] ?? null;
        const catalog = catalogs?.filter(val => val.product_name == value)[0] ?? null;
        const newFormValues = [...formValues];

        if(catalog) {
            newFormValues[index]['productId'] = catalog?._id;
            newFormValues[index]['unit'] = catalog?.unit;
            newFormValues[index]['productName'] = catalog?.product_name;

            // Check if the product is discounted and calculate the unit price accordingly
            if(catalog?.is_discounted && catalog?.discount_amount) {
                newFormValues[index]['unitPrice'] = Number(catalog?.price) - Number(catalog?.discount_amount)
            } else {
                newFormValues[index]['unitPrice'] = Number(catalog?.price)
            }

            newFormValues[index]['qty'] = newFormValues[index]['qty'] ? newFormValues[index]['qty'] : 1;

            newFormValues[index]['totalPrice'] = newFormValues[index]['qty'] && newFormValues[index]['unitPrice'] 
                                                    ?
                                                 newFormValues[index]['unitPrice'] * newFormValues[index]['qty']
                                                 : newFormValues[index]['unitPrice'];
            // newFormValues[index]['manufacture'] = catalog?.manufacture;
            setFormValues(newFormValues);
        }
    }

    const net_total = formValues?.reduce((sum, item) => sum + item.totalPrice, 0);

    const deliveryFees = watch('delivery_fees');
    // const deliFees = deliveryFees ? Number(deliveryFees) : 0;
    const total = Number(net_total) + Number(deliveryFees);

    React.useEffect(() => {
        getAllProductCategoryList();
        // need to add ecommerce as a parameter for ecommerce order
        getProductCatalogList('ecommerce', true);
    }, [categoryFilter]);


    const handleBackToList = () => {
        navigate("/ecommerce-orders");
    };

    const onSubmit = (data) => {

        let order_data = {
            _id: order_id,
            address: data?.address,
            delivery_fees: Number(data?.delivery_fees),
            description: data?.description ? data?.description : description,
            payment_method: payment,
            product_list_data: JSON.stringify(formValues),
            net_total: net_total,
            total: total
        };

        updateEcommerceOrder(order_data).then(data => {
            if (data?.message === "success") {
                showNoti("Order updated successfully", "success");
                navigate("/ecommerce-orders");
            }
        })
    };


    React.useEffect(() => {
        refreshDialogState();
    }, []);

    return (
        <>
            <Box sx={{ pb: 16 }}>
                <SessionBox>

                    <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: '20px' }}>
                            <Typography variant={'h3'} color={'text.primary'}>Order</Typography>
                        </Box>

                        <Stack>
                            <StatusMenu orderId={order_id} status={data?.status} actionSuccess={() => { setRefreshFlag(!refreshFlag) }} fees={deliveryFees} />
                            <Typography sx={{fontSize: 14}}><b>Ordered Date -</b> {formatVal(data?.created_at, "date")} </Typography>
                        </Stack>

                    </SessionBoxHeader>

                    <SessionBoxContent>
                        <Box sx={{ p: 10, width: '100%' }}>
                            <form>

                                <Box
                                    minWidth={"100%"}
                                    sx={{ borderBottom: 1, borderColor: theme === "dark" ? "#575757" : "lightgray", pb: 5 }}
                                >

                                    {/* Account Info */}
                                    <Typography variant={'h6'} color={'text.primary'}>Account Info</Typography>
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gridGap: 10,
                                            minWidth: "100%",
                                            marginBottom: "2rem"
                                        }}
                                    >
                                        <TextBox
                                            label="Account Name"
                                            value={data?.user_name || ""}
                                            disabled
                                        />

                                        <TextBox
                                            label="Phone Number"
                                            value={data?.user_phone_no || ""}
                                            disabled
                                        />
                                    </Box>

                                    {/* Billing To section */}
                                    <Typography variant={'h6'} color={'text.primary'}>Billing To</Typography>
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gridGap: 10,
                                            minWidth: "100%",
                                            marginBottom: "2rem"
                                        }}
                                    >
                                        <TextBox
                                            label="Name"
                                            value={data?.customer_name || ""}
                                            disabled
                                        />
                                        <TextBox
                                            label="Phone Number"
                                            value={data?.customer_phone || ""}
                                            disabled
                                        />
                                        <TextBox
                                            label="Region"
                                            value={data?.region_mm_name || ""}
                                            disabled
                                        />

                                        <TextBox
                                            label="Township"
                                            value={data?.township_mm_name || ""}
                                            disabled
                                        />

                                        {/* controlled textbox is - textbox field wrapped with Controller Component from react hook form */}
                                        <ControlledTextBox
                                            name={'address'} control={control}
                                            label="Address" placeholder={"Type address..."}
                                            errMsg={errors.address?.message}
                                            disabled={data?.status === "submitted" || data?.status === "confirm" ? false : true}
                                        />

                                        <TextBox
                                            label="Delivery Instruction"
                                            value={data?.delivery_instruction || ""}
                                            disabled
                                        />

                                    </Box>

                                    {/* Delivery Fees & Payment Method */}
                                    <Typography variant={'h6'} color={'text.primary'}>Delivery Fees & Payment Method</Typography>
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gridGap: 10,
                                            minWidth: "100%",
                                            marginBottom: "2rem"
                                        }}
                                    >
                                        <ControlledTextBox
                                            name={'delivery_fees'} control={control}
                                            label="Delivery Fees" placeholder="Type delivery fees"
                                            errMsg={errors.delivery_fees?.message}
                                            disabled={data?.status === "submitted" || data?.status === "confirm" ? false : true}
                                        />

                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
                                            <RadioButtonGroup
                                                value={payment}
                                                data={Object.values(paymentMethod)}
                                                control={control}
                                                name={'payment_method'}
                                                onChange={onPaymentMethodChange}
                                                disabled={data?.status != 'submitted' && data?.status != 'confirm' || !hasPermission('updateEcommerceOrderatSubmittedStage')}
                                            />
                                        </Box>
                                    </Box>

                                    <Divider />

                                    {/* items */}
                                    <Typography variant={'h6'} color={'text.primary'}>Items</Typography>
                                    {formValues?.map((element, index) => (
                                        <Box key={index} style={{ padding: '0px', flexDirection: 'column' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <Dropdown
                                                    iniValue={
                                                        element.categoryEnName ? element.categoryEnName : null
                                                    }
                                                    dataSource={productCategory.map(category => category.en_name) || []}
                                                    placeholder="Select Category"
                                                    selectedOption={(value) => handleCategorySelected(value, index)}
                                                    sx={{ minWidth: 200 }}
                                                    disabled={data?.status != 'submitted' && data?.status != 'confirm' || !hasPermission('updateEcommerceOrderatSubmittedStage')}
                                                />
                                                <Dropdown
                                                    iniValue={
                                                        element.productName ? element.productName : null
                                                    }
                                                    dataSource={catalogs?.map(catalog => catalog?.product_name) || []}
                                                    placeholder="Select Product Name"
                                                    selectedOption={(value) => handleCatalogSelected(value, index)}
                                                    sx={{ minWidth: 200 }}
                                                    disabled={data?.status != 'submitted' && data?.status != 'confirm' || !hasPermission('updateEcommerceOrderatSubmittedStage')}
                                                    onOpen= {(e) => handleOptionsOpen(e, index)}
                                                />
                                                {/* <TextBox
                                                label="Brand"
                                                name="manufacture"
                                                sx={{ minWidth: 70 }}
                                                readOnly={true}
                                                value={element.manufacture || ''}
                                                disabled={data?.status != 'submitted' && data?.status != 'confirm'}
                                            /> */}
                                                <TextBox
                                                    label="Unit"
                                                    name="unit"
                                                    sx={{ minWidth: 70 }}
                                                    readOnly={true}
                                                    value={element.unit || ''}
                                                    disabled={true}
                                                />
                                                <TextBox
                                                    label="Unit Price"
                                                    name="unitPrice"
                                                    type="number"
                                                    sx={{ minWidth: 100 }}
                                                    value={element.unitPrice || ''}
                                                    onChange={(e) => handleChange(index, e)}
                                                    disabled={data?.status != 'submitted' && data?.status != 'confirm' || !hasPermission('updateEcommerceOrderatSubmittedStage')}
                                                />

                                                <TextBox
                                                    label="Qty"
                                                    name="qty"
                                                    sx={{
                                                        maxWidth: 100,
                                                    }}
                                                    type="number"
                                                    value={element.qty || ''}
                                                    onChange={(e) => handleChange(index, e)}
                                                    borderColor={element?.isLowStock && element?.trackStock === true ? "red" : null}
                                                    instock={element?.isLowStock && element?.trackStock === true ? 'instock ' + element?.instock : null}
                                                    disabled={data?.status != 'submitted' && data?.status != 'confirm' || !hasPermission('updateEcommerceOrderatSubmittedStage')}
                                                />
                                                <TextBox
                                                    label="Amount"
                                                    name="amount"
                                                    value={element.totalPrice || ''}
                                                    readOnly={true}
                                                    disabled={true}
                                                />

                                                {/* <StyledIconButton label={index ? 'Delete' : ''} onClick={() => index ? removeFormFields(index) : null} disabled={data?.status != "submitted" && data?.status != "confirm" || !hasPermission('updateEcommerceOrderatSubmittedStage')}>
                                                    {
                                                        index ? <Delete /> : <MoreVert />
                                                    }
                                                </StyledIconButton> */}

                                                <StyledIconButton label={'Delete'} onClick={() => removeFormFields(index) } disabled={data?.status != "submitted" && data?.status != "confirm" || !hasPermission('updateEcommerceOrderatSubmittedStage')}>
                                                    <Delete />
                                                </StyledIconButton>
                                            </Box>
                                        </Box>
                                    ))}

                                    <Button variant="text" color="primary" onClick={addFormFields} disabled={data?.status != "submitted" || !hasPermission('updateEcommerceOrderatSubmittedStage')}>
                                        <AddIcon sx={{ mr: 2 }} /> Add New Item
                                    </Button>

                                    <Divider />

                                    {/* description and total amount section */}
                                    <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                        <Box style={{ width: '70%' }}>
                                            <TextField
                                                name="description"
                                                value={description || ""}
                                                inputProps={register('description')}
                                                placeholder="Write a description to the recipient..."
                                                multiline
                                                rows={3}
                                                variant="outlined"
                                                fullWidth
                                                onChange={(e) => handleDescription(e.target.value)}
                                                disabled={
                                                    (data?.status != "confirm" && data?.status != "submitted") 
                                                    ||
                                                    !hasPermission('updateEcommerceOrderatSubmittedStage')
                                                }
                                            />
                                        </Box>
                                        <Box style={{ width: '30%', flexDirection: 'column', display: 'flex', justifyContent: 'center', background: theme === 'dark' ? '#2c313a' : '#F7F7F8', margin: '10px', borderRadius: '5px', padding: '15px' }}>
                                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="h6">Net Total:</Typography>
                                                <Typography variant="h6">{formatVal(net_total, 'number')} MMK</Typography>
                                            </Box>
                                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="h6">Delivery Fees:</Typography>
                                                <Typography variant="h6">{formatVal(deliveryFees, 'number')} MMK</Typography>
                                            </Box>
                                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="h5">Total:</Typography>
                                                <Typography variant="h5">{formatVal(total, 'number')} MMK </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>


                                {/* Button Container */}
                                <Box width={"100%"}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "end",
                                            alignItems: "center",
                                            gap: 4,
                                            pt: 10
                                        }}
                                    >
                                        <Button onClick={handleBackToList} variant="outlined" color="primary">
                                            Cancel
                                        </Button>

                                        {
                                            (data?.status == "submitted" || data?.status == "confirm") &&
                                                (hasPermission('updateEcommerceOrderatSubmittedStage')) ? (
                                                <>
                                                    <LoadingButton
                                                        isLoading={apiAction.isLoading}
                                                        label="save"
                                                        onClick={handleSubmit(onSubmit)}
                                                        loadingIconSize={20}
                                                        disabled={false}
                                                    />
                                                </>) : null
                                        }
                                    </Box>
                                </Box>

                            </form>
                        </Box>
                    </SessionBoxContent>
                </SessionBox>
            </Box>
        </>
    );
};

export default EcommerceOrderPage;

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
const ControlledTextBox = (props) => {
    return (
        <Controller
            name={props.name}
            control={props.control}
            render={({ field: { onChange, value } }) => (
                <TextBox
                    {...props}
                    value={value} onChange={onChange}
                    errMsg={props.errMsg}
                    placeholder={props.placeholder}
                    label={props.label}
                />
            )}
        />
    )
}