import { Button, Dialog, DialogContent, InputAdornment, TextField, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Close } from '@mui/icons-material';
import { DataTable, LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, StyledTab, StyledTabs } from "../../components";
import { Box } from '@mui/system';
import { useNewRows, useSettlement, useShop } from "../../features";
// import EditableTextBox from "../../components/Inputs/EditableTextBox";
import SettlementPrintPreview from "./__settlementPrintPreview";
import { formatVal } from '../../utils/string';
import PercentIcon from '@mui/icons-material/Percent';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';

const columns = [
    { field: 'invoice_id', headerName: 'Invoice ID', sortable: false, flex: 1 },
    { field: 'created_at', headerName: 'Created Date', sortable: false, flex: 1 },
    { field: 'credit_point_amount', headerName: 'Credit Point Amount', sortable: false, flex: 1 },
    { field: 'cash_down_amount', headerName: 'Cash Down Amount', sortable: false, flex: 1 },
    { field: 'total_amount', headerName: 'Total Amount', sortable: false, flex: 1 },
];

const createData = (invoices) => {
    return invoices.map(invoice => ({
        id: invoice._id,
        invoice_id: invoice.invoice_id,
        created_at: formatVal(invoice.created_at, 'date'),
        credit_point_amount: invoice.point_pay_amount,
        cash_down_amount: invoice.cash_down_amount,
        total_amount: invoice.total_amount
    }));
}

/**
 * ## Create Settlement Dialog
 * @param {Boolean} isOpen
 * @param {Event} handleClose
 * @param {Object} shop 
 * @param {Event} onCreateSuccess
 * @returns 
 */
const CreateSettlementDialog = (props) => {
    const { addNewRow } = useNewRows();
    const { isOpen, mode, settlement, shop } = props.dialogProps;
    const { apiAction: shopApiAction, getUnsettledInvoices } = useShop();
    const { apiAction: settlementApiAction, createNewSettlement, editSettlement, refreshDialogState } = useSettlement();

    const [invoiceList, setInvoiceList] = useState([]);
    const [selectedInvoiceIds, setSelectedInvoiceIds] = useState([]);
    const [totalCreditPoint, setTotalCreditPoint] = useState(0);
    const [totalAmount, setTotalAmount] = useState(0);
    // const [commissionAmount, setCommissionAmount] = useState(0);
    const [createdSettlement, setCreatedSettlement] = useState(null);
    const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
    const [ actualPayment, setActualPayment ] = useState(0);
    const [ percentValue, setPercentValue ] = useState(0);
    const [ mmkValue, setMmkValue ] = useState(0);

    const [selectedList, setSelectedList] = useState([]);
    const [unSelectedList, setUnselectedList] = useState([]);
    const [tab, setTab] = useState(0);

    const seperateSelectedAndUnselected = (invoices) => {
        let selected = invoices.filter(inv => Boolean(inv.settlement_id));
        let unSelected = invoices.filter(inv => Boolean(inv.settlement_id) !== true);

        setSelectedList(createData(selected));
        setUnselectedList(createData(unSelected));
    }

    const handleEdit = (invoices) => {
        seperateSelectedAndUnselected(invoices);
        // setCommissionAmount(settlement.commission_amount);
        setMmkValue(settlement.commission_amount);
    }

    useEffect(() => {
        if (shop && isOpen) {
            refreshDialogState();
            const controller = new AbortController();
            getUnsettledInvoices(shop._id, mode == 'edit' ? false : true, '', { signal: controller.signal })
                .then(invoices => {
                    setInvoiceList(invoices);
                    onInvoiceSelect(createData(invoices.filter(inv => Boolean(inv.settlement_id))))
                    mode == 'edit' && handleEdit(invoices);
                });

            return () => {
                reset();
                controller.abort();
            }
        }
    }, []);

    useEffect(() => {
        let discountedAmount = totalCreditPoint - mmkValue;
        setActualPayment(discountedAmount);
    }, [totalCreditPoint, mmkValue, actualPayment])

    const reset = () => {
        setTotalCreditPoint(0);
        setInvoiceList([]);
        // setCommissionAmount(0);
        setActualPayment(0);
        setMmkValue(0);
        setPercentValue(0);
    }

    const handleInvoiceUnSelect = (invoices) => {
        setSelectedList(invoices);
        let unSelected = createData(invoiceList);
        invoices.forEach(inv => {
            unSelected = unSelected.filter(x => inv.id !== x.id);
        });
        setUnselectedList(unSelected);
        onInvoiceSelect(invoices);
    };

    const handleInvoiceSelect = (invoices) => {
        let selected = [
            ...selectedList,
            ...invoices,
        ]
        setSelectedList(selected);
        let unSelected = createData(invoiceList);
        selected.forEach(inv => {
            unSelected = unSelected.filter(x => inv.id !== x.id);
        });

        setUnselectedList(unSelected);
        onInvoiceSelect(selected);
    }

    const onInvoiceSelect = (invoices) => {
        const invoiceIds = [];
        let totalAmount = 0;
        let totalCreditPoint = 0;
        Object.values(invoices).forEach((invoice) => {
            invoiceIds.push(invoice.id);
            totalCreditPoint += Number(invoice['credit_point_amount']);
            totalAmount += Number(invoice['credit_point_amount']) + Number(invoice['cash_down_amount']);
        });
        setTotalCreditPoint(totalCreditPoint);
        setTotalAmount(totalAmount);
        setSelectedInvoiceIds(invoiceIds);
    }

    const createSettlement = async () => {
        let invoice_ids = selectedInvoiceIds ?? [];
        let data = {
            shop_id: shop._id,
            commission_amount: mmkValue,
            invoice_ids: JSON.stringify(invoice_ids)
        };
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            formData.append(key, value)
        })

        createNewSettlement(formData).then(settlement => {
            let id = settlement._id;
            addNewRow(id);
            setCreatedSettlement(settlement);
            setIsPrintPreviewOpen(true);
            props.onCreateSuccess();
        });
    }

    const swapPercentToMMK = (value) => {
        setPercentValue(value);
        let discountMMK = totalCreditPoint * (value / 100);
        setMmkValue(discountMMK);
        let discountedAmount = totalCreditPoint - discountMMK;
        setActualPayment(discountedAmount);
    }

    const swapMmkToPercent = (value) => {
        setMmkValue(value);
        let discountPercent = ( value / totalCreditPoint ) * 100;
        setPercentValue(discountPercent);
        let discountedAmount = totalCreditPoint - value;
        setActualPayment(discountedAmount);
    }

    const handleEditSettlement = async () => {
        let invoice_ids = selectedInvoiceIds ?? [];
        let data = {
            settlement_id: settlement._id,
            commission_amount: mmkValue,
            invoice_ids: JSON.stringify(invoice_ids)
        };
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            formData.append(key, value)
        })

        editSettlement(formData).then(() => {
            props.handleClose();
            props.onCreateSuccess();
        })
    }

    return (
        shop &&
        <Dialog open={isOpen} maxWidth="md" fullWidth={true}>
            <SettlementPrintPreview
                isOpen={isPrintPreviewOpen}
                handleClose={() => { setIsPrintPreviewOpen(false); props.handleClose(); }}
                shop={shop}
                settlement={createdSettlement}
                onActionSuccess={() => props.onCreateSuccess()}
            />
            <StyledDialogHeader title={mode === 'edit' ? "Edit Settlement" : "Create Settlement"}>
                <StyledIconButton label='Close' onClick={props.handleClose}>
                    <Close />
                </StyledIconButton>
            </StyledDialogHeader>

            <DialogContent>
                <Box sx={{ height: '500px', width: '100%' }}>
                    <Typography variant="h4" sx={{ marginBottom: '20px' }}>{mode === 'edit' ? "Reorder Invoice List" : "Select Invoice"}</Typography>

                    {
                        mode === 'edit' ? (
                            <>
                                <StyledTabs value={tab}>
                                    <StyledTab label='Checked' id={0} onClick={() => setTab(0)} />
                                    <StyledTab label='Unchecked' id={0} onClick={() => setTab(1)} />
                                </StyledTabs>
                                {/* <Box> */}
                                {tab == 0 &&
                                    <DataTable
                                        isLoading={shopApiAction.isLoading}
                                        errMsg={"There is no invoices to make settlement"}
                                        // rows={createData(invoiceList)}
                                        rows={selectedList}
                                        columns={columns}
                                        onSelectRows={handleInvoiceUnSelect}
                                        selectedRows={selectedList}
                                    />
                                }
                                {tab == 1 &&
                                    <DataTable
                                        errMsg={"There is no invoices to make settlement"}
                                        isLoading={shopApiAction.isLoading}
                                        rows={unSelectedList}
                                        columns={columns}
                                        onSelectRows={handleInvoiceSelect}
                                        selectedRows={[]}
                                    />
                                    // <DepositTabContent committeeId={committee_id} officeId={committee.office_id} />
                                }
                                {/* </Box> */}
                            </>
                        ) :
                            (
                                <DataTable
                                    errMsg={"There is no invoices to make settlement"}
                                    isLoading={shopApiAction.isLoading}
                                    rows={createData(invoiceList)}
                                    columns={columns}
                                    onSelectRows={onInvoiceSelect}
                                    selectedRows={selectedList}
                                />
                            )
                    }
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 3 }}>
                    <Box sx={{ width: '50%', display: 'grid', gridTemplateColumns: 'auto auto', columnGap: '20px', alignItems: 'center' }}>
                        <Typography variant="h6">Total Amount</Typography>
                        <Typography variant="h5">{formatVal(totalAmount, "number")}</Typography>
                        <Typography variant="h6">Total Credit Point</Typography>
                        <Typography variant="h5">{formatVal(totalCreditPoint, "number")}</Typography>
                        <Typography variant="h6">Purchase Discount Amount</Typography>
                        <PurchaseDiscountRow percentValue={percentValue} mmkValue={mmkValue} percentToMMK={(value) => swapPercentToMMK(value)} mmkToPercent={(value) => swapMmkToPercent(value)}/>
                        <Typography variant="h6">Actual Payment</Typography>
                        <Typography variant="h5">{formatVal(actualPayment, "number")}</Typography>
                    </Box>
                </Box>

            </DialogContent>

            <StyledDialogAction isError={settlementApiAction.isError} errMsg={settlementApiAction.errorMessage}>
                <Button variant='outlined' onClick={props.handleClose}>
                    Cancel
                </Button>
                <LoadingButton
                    isLoading={settlementApiAction.isLoading}
                    onClick={mode === 'edit' ? handleEditSettlement : createSettlement}
                    label="Save As Draft"
                    loadingIconSize={20}
                    disabled={invoiceList.length < 1 || totalCreditPoint <= 0}
                />
            </StyledDialogAction>
        </Dialog>
    )
}

export default CreateSettlementDialog;

const PurchaseDiscountField = ({value, endAdornment, changeUnitFunc}) => {
    const [ fieldValue, setFieldValue ] = useState(value ?? 0);

    const changeUnitValue = (val) => {
        setFieldValue(val)
        changeUnitFunc(val);
    };

    useEffect(() => {
        setFieldValue(isNaN(value) ? 0 : value);
        changeUnitValue(isNaN(value) ? 0 : value);
    }, [value]);

    return (
        <>
            <TextField
                sx={{
                '& .MuiOutlinedInput-input': {
                  '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
                    '-webkit-appearance': 'none'
                },
                }}}
                size='small'
                maxWidth="200px"
                type="number"
                fullWidth
                value={fieldValue}
                onChange={(e) => changeUnitValue(e.target.value)}
                InputProps={{
                    endAdornment: <InputAdornment position="end">
                        {
                            typeof (endAdornment) === 'string' ? (
                                <Typography>{endAdornment}</Typography>
                            ) : ( endAdornment )
                        }
                    </InputAdornment>,
                    autoComplete: "off"
                }}
            />
        </>
    )
}

const PurchaseDiscountRow = ({percentValue, mmkValue, percentToMMK, mmkToPercent }) => {
    return (
        <Box sx={{display: 'flex', flexDirection: "row"}}>
            <PurchaseDiscountField value={percentValue} endAdornment={<PercentIcon />} changeUnitFunc={percentToMMK} />
            <Box sx={{pt: '20px', px: '20px' }}>
                <SwapHorizIcon />
            </Box>
            <PurchaseDiscountField value={mmkValue} endAdornment={"MMK"} changeUnitFunc={mmkToPercent}/>
        </Box>
    )
}