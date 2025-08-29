import React from "react";
import { Dropdown, SessionBox, SessionBoxContent, TYDateRangePicker, TextBox } from "../../components";
import { Box } from "@mui/system";
import { Button, CircularProgress, FormGroup, FormHelperText, FormLabel, Typography } from "@mui/material";
import Diversity3Icon from '@mui/icons-material/Diversity3';
import Diversity2Icon from '@mui/icons-material/Diversity2';
import StoreIcon from '@mui/icons-material/Store';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import SavingsIcon from '@mui/icons-material/Savings';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PieChartIcon from '@mui/icons-material/PieChart';
import DownloadIcon from '@mui/icons-material/Download';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import InventoryIcon from '@mui/icons-material/Inventory';
import ListIcon from '@mui/icons-material/List';
import NewspaperIcon from "@mui/icons-material/Newspaper";
import ShoppingBasketIcon from '@mui/icons-material/ShoppingBasket';
import BarChartIcon from '@mui/icons-material/BarChart';
import dayjs from "dayjs";
import { useDataExport, useUser } from "../../features";
import CommitteeSelector from "../../components/Inputs/CommitteeSelector";
import MemberSelector from "../../components/Inputs/MemberSelector";
import ProductTypeSelector from "../../components/Inputs/ProductTypeSelector";

const DataExportPage = () => {
    const { hasPermission } = useUser();
    const { moduleParam,  excelFormat, downloadData} = useDataExport();
    const modules = [
        { name: "Committee", icon:  <Diversity3Icon sx={{fontSize: '130%'}}/>, paramName: moduleParam.COMMITTEE, permissionName: "exportCommittee" },
        { name: "Member", icon:  <Diversity2Icon sx={{fontSize: '130%'}}/>, paramName: moduleParam.MEMBER, permissionName: "exportMember" },
        { name: "Shop", icon:  <StoreIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.SHOP, permissionName: "exportShop" },
        { name: "Deposit Contract", icon:  <MonetizationOnIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.DEPOSIT_CONTRACT, permissionName: "exportDepositContract" },
        { name: "Loan Contract", icon:  <SavingsIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.LOAN_CONTRACT, permissionName: "exportLoanContract" },
        { name: "Settlement", icon:  <CurrencyExchangeIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.SETTLEMENT, permissionName: "exportSettlement" },
        { name: "Funding Transfer", icon:  <VolunteerActivismIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.FUNDING_TRANSFER, permissionName: "exportFundingTransfer" },
        { name: "Fund Receiving Invoice", icon:  <ReceiptIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.FUND_RECEIVING_INVOICE, permissionName: "exportFundReceivingInvoice" },
        { name: "Fund Allocation", icon:  <PieChartIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.FUND_ALLOCATION, permissionName: "exportFundAllocation" },
        { name: "Revenue Transfers", icon:  <TrendingUpIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.REVENUE_TRANSFERS, permissionName: "exportRevenueTransfer" },
        { name: "Product", icon:  <InventoryIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.PRODUCT, permissionName: "exportProduct" },
        { name: "Invoice List", icon:  <ListIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.INVOICE_LIST, permissionName: "exportInvoiceList" },
        { name: "Article List", icon: <NewspaperIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.ARTICLE_LIST, permissionName: "exportArticleList" },
        { name: "Ecommerce Orders", icon: <ShoppingBasketIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.ECOMMERECE_ORDER, permissionName: "exportEcommerceOrder" },
        { name: "Article Logs", icon: <BarChartIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.ARTICLE_LOG_LIST, permissionName: "exportArticleLog" },
        { name: "Product Logs", icon: <BarChartIcon sx={{fontSize: '130%'}}/>, paramName: moduleParam.PRODUCT_LOG_LIST, permissionName: "exportProductLog" }
    ];

    const modulesRequiringDates = ['member', 'ecommerce_order'];

    const fileFormats = Object.values(excelFormat).map(f => ({ label: f }));

    const [selectedModule, setSelectedModule] = React.useState(null);

    const [status, setStatus] = React.useState({ isLoading: false, message: '', isError: false, isSuccess: false });
    const [paramInfo, setParamInfo] = React.useState({ format: '', dateFrom: '', dateTo: '', fileName: '', committee_id: '', memberType: '', productType : '' });
    const [isValidDate, setIsValidDate] = React.useState(false); // show at first
    const [selectedDateRange, setSelectedDateRange] = React.useState(null);

    const isSelectedModule = (moduleName) => selectedModule?.name == moduleName;

    const toggleModule = (module) => {
        if(module.name == selectedModule?.name) {
            return setSelectedModule(null);
        }
        setStatus({isLoading: false, message: '', isError: false, isSuccess: false});
        setParamInfo({ format: '', dateFrom: '', dateTo: '', fileName: '', committee_id: '', memberType: '', productType : '' })
        setSelectedModule(module);
        clearDateRange();
    }

    const handleCommitteeSelect = (committee) => {
        setParamInfo(prevState => ({ ...prevState, committee_id: committee?._id || '' }))
  }

    const onExport = async () => {
        if(selectedModule?.paramName == 'member' && paramInfo?.memberType === '') {
           return setStatus(prevState => ({...prevState, isLoading: false, isError: true, isSuccess: false, message: 'Please choose your member type'}))
        }

        if(selectedModule?.paramName == 'member' && (paramInfo?.dateFrom === '' || paramInfo?.dateTo === '')) {
            return setStatus(prevState => ({...prevState, isLoading: false, isError: true, isSuccess: false, message: 'Please choose date range'}))
        }

        // if(selectedModule?.paramName == 'product' && paramInfo?.productType === '') {
        //     return setStatus(prevState => ({...prevState, isLoading: false, isError: true, isSuccess: false, message: 'Please choose your product type'}))
        // }

        try {
            setStatus(prevState => ({ ...prevState, isLoading: true, isError: false, isSuccess: false, message: 'Downloading...' }));
            await downloadData(
                selectedModule.paramName, 
                { dateFrom: paramInfo.dateFrom, dateTo: paramInfo.dateTo, committee_id: paramInfo.committee_id, member_type: paramInfo.memberType, product_type: paramInfo.productType, article_id: '', search_term: '', product_id: '' }, 
                paramInfo.format, 
                paramInfo.fileName
            );
            setStatus(prevState => ({ ...prevState, isLoading: false, isError: false, isSuccess: true, message: `Successfully downloaded ${paramInfo.fileName}` }));
        }
        catch(err) {
            setStatus(prevState => ({ ...prevState, isLoading: false, isError: true, isSuccess: false, message: 'Fail to download' }));
        }
    }


    const buildFileName = () => {
        let fileName = '';
        if(selectedModule && paramInfo.format) {
            fileName += selectedModule.name;
            if(paramInfo.dateFrom || paramInfo.dateTo) {
                fileName += `(${paramInfo.dateFrom} ~ ${paramInfo.dateTo || dayjs().format('YYYY-MM-DD')})`;
            }
            fileName += `.${paramInfo.format}`;
        }

        setParamInfo(prevState => ({ ...prevState, fileName }));
    }

    React.useEffect(() => {
        const isAllNull = Object.values(paramInfo).every(val => !val);
        if(isAllNull) return;

        buildFileName();
    }, [selectedModule, paramInfo.format, paramInfo.dateFrom, paramInfo.dateTo]);


    const handleDateRangeChange = (dates) => {
            const maxRange = 3;

            if (modulesRequiringDates.includes(selectedModule?.paramName) && !dates) {
                setStatus(prevState => ({
                    ...prevState,
                    isLoading: false,
                    isError: true,
                    isSuccess: false,
                    message: 'Please choose date range'
                }));
                setParamInfo(prevState => ({
                    ...prevState,
                    dateFrom: '',
                    dateTo: ''
                }));
                setIsValidDate(false);
                return;
            }
            setSelectedDateRange(dates);
            const [dateFrom, dateTo] = dates;
            setIsValidDate(true);
            
            if(dateFrom && dateTo && dayjs(dateTo).diff(dateFrom, 'month') > maxRange - 1) {
                setStatus(prevState => ({...prevState, isLoading: false, isError: true, isSuccess: false, message: `Date range should not exceed ${maxRange} months` }));
            } else {
                setStatus(prevState => ({...prevState, isLoading: false, isError: false, isSuccess: true, message: ''}));
                setParamInfo(prevState => ({...prevState, dateFrom: dateFrom? dayjs(dateFrom).format('YYYY-MM-DD') : '', dateTo: dateTo? dayjs(dateTo).format('YYYY-MM-DD') : '' }));
            }
    }

    const clearDateRange = () => {
        setSelectedDateRange(null);
        setIsValidDate(false);
    };

    return (
        hasPermission('exportCSV') && 
        <SessionBox>
            <SessionBoxContent>
                <Box sx={{ display: 'flex', width: '100%', gap: '30px'}}>
                    
                    <Box sx={{ width: '40%' }}>
                        <Typography variant="h3" sx={{ marginBottom: '25px' }}>Choose module</Typography>
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '20px' }}>
                            {
                                modules.map(module => (
                                    hasPermission(module.permissionName) && 
                                        <Box key={module.name} onClick={ () => toggleModule(module) } sx={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '20px 10px', borderRadius: '10px', border: isSelectedModule(module.name) ? '1px solid #613F31' : '1px solid lightGray', color: isSelectedModule(module.name) ? '#613F31': 'inherit', cursor: 'pointer', bgcolor: isSelectedModule(module.name) ? '#613f3114' : 'transparent', transition: 'background-color .2s linear', '&:hover': { bgcolor: '#613f3114' }}}>
                                            { module.icon } 
                                            <Typography variant="h5">
                                                { module.name }
                                            </Typography>
                                        </Box>
                                ))
                            }
                        </Box>
                    </Box>

                    <Box sx={{ width: '60%', marginLeft: '40px', opacity: selectedModule ? 1 : 0.4 }}>
                        <Typography variant="h3" sx={{ marginBottom: '25px' }}>Setting</Typography>
                        <Box sx={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
                            <FormGroup>
                                <FormLabel sx={{ m: 0, mb: 1 }}>
                                    Date Range {modulesRequiringDates.includes(selectedModule?.paramName) ? '*' : '(Optional)'}
                                </FormLabel>
                                <TYDateRangePicker 
                                    placeholder="Select Date Range" 
                                    readOnly={!selectedModule}
                                    onChange={handleDateRangeChange}
                                    value={selectedDateRange}
                                />
                            {modulesRequiringDates.includes(selectedModule?.paramName) && !isValidDate && (
                            <FormHelperText sx={{ color: 'red' }}>Please choose date range</FormHelperText>
                            )}
                            </FormGroup>
                           {
                            selectedModule?.paramName == 'invoice' || selectedModule?.paramName == 'member' ? (
                                    <FormGroup>
                                        <FormLabel sx={{m: 0}}>Committee <span style={{color: 'red'}}>*</span></FormLabel>
                                        <CommitteeSelector
                                                onCommitteeSelect={handleCommitteeSelect}
                                                sx={{ flexWrap: 'wrap' }}
                                        />
                                    </FormGroup>
                                ):null
                           }
                           {/* this is only for temporary */}
                           {
                            selectedModule?.paramName == 'member' ? (
                                <FormGroup>
                                    <FormLabel sx={{m: 0}}>Member Type <span style={{color:'red'}}>*</span></FormLabel>
                                    <MemberSelector
                                        committeeId={paramInfo.committee_id}
                                        onMemberTypeSelect={(type) => setParamInfo(prev => ({...prev, memberType : type || ''}))}
                                        sx={{ flexWrap: 'wrap' }}
                                    />
                                    {paramInfo?.memberType === '' && <FormHelperText sx={{color: 'red'}}>Please, first select a member type</FormHelperText>}
                                </FormGroup>
                            ) : null
                           }
                           {
                            selectedModule?.paramName == 'product' ? (
                                <FormGroup>
                                    <FormLabel sx={{m: 0}}>Product Type</FormLabel>
                                    <ProductTypeSelector
                                        onProductTypeSelect={(type) => setParamInfo(prev => {
                                            return {...prev, productType : type || null}
                                        })}
                                        sx={{ flexWrap: 'wrap' }}
                                    />
                                    {/* {paramInfo?.productType === '' && <FormHelperText sx={{color:'red'}}>Please, first select a product type</FormHelperText>} */}
                                </FormGroup>
                            ) : null
                           }
                            <FormGroup>
                                <FormLabel sx={{m: 0}}>File Format <span style={{color: 'red'}}>*</span></FormLabel>
                                <Dropdown
                                    dataSource={fileFormats.filter(item => (modulesRequiringDates.includes(selectedModule?.paramName) ? item.label !== "csv" && {label: item.label} : {label : item.label}))}
                                    placeholder="Select file format"
                                    readOnly={!selectedModule}
                                    selectedOption={(format) => setParamInfo(prevState => ({ ...prevState, format: format?.label || '' }))}
                                />
                            </FormGroup>
                            <FormGroup>
                                <FormLabel sx={{m: 0}}>File Name</FormLabel>
                                <TextBox placeholder="File Name" InputProps={{ readOnly: true }} value={paramInfo.fileName}/>
                            </FormGroup>
                            <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center', color: status.isError ? '#dc3545' : status.isSuccess ? '#28a745' : 'gray' }}>
                                <CircularProgress size={30} sx={{color: (theme) => theme.palette.primary, display: status.isLoading ? 'block' : 'none'}}/>
                                <Typography variant="caption">{ status.message }</Typography>
                            </Box>
                            {/* after test reopen the disabled */}
                            <Button 
                                variant="contained" 
                                sx={{p: 4}} 
                                disabled={
                                    !selectedModule || 
                                    status.isLoading || 
                                    status.isError || 
                                    !paramInfo.format || 
                                    (modulesRequiringDates.includes(selectedModule?.paramName) && !isValidDate)
                                } 
                                onClick={onExport}
                            >
                                <DownloadIcon/> Export File
                            </Button>
                        </Box>
                    </Box>

                </Box>
            </SessionBoxContent>
        </SessionBox>
    )
}

export default DataExportPage;