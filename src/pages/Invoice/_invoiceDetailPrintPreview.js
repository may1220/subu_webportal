import React from 'react'
import TYPrintPreviewDialog from '../../components/Dailog/TYPrintPreview'
import { Box, Divider, TextField, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { BasicTable } from '../../components';
import { useThemeSetting } from '../../features';
import envSetting from '../../configs/_setting';

const A4Size = {
  width: 21,
  height: 29.7,
  unit: 'cm'
}

const columns = [
  { id: 'productName', label: 'Product Name', minWidth: 100 },
  { id: 'unitPrice', label: 'Unit Price', minWidth: 100 },
  { id: 'unit', label: 'Unit', minWidth: 100 },
  { id: 'qty', label: 'QTY', minWidth: 100 },
  { id: 'totalPrice', label: 'Amount MMK', minWidth: 100 },
];

const createData = (data = []) => {
    return data?.map(item => {
        return {
            ...item,
        }
    })
}

const InvoiceDetailPrintPreview = (props) => {
    const data = props.data;

    const info = [
      {title: 'Invoice Date', value: dayjs(data.created_at).format('YYYY-MM-DD')},
      {title: 'Invoice Number', value: data.invoice_id},
      {title: 'Shop Name', value: data.shop_name},
    ]

  return (
    <TYPrintPreviewDialog  open={props.isOpen} isOpen={props.isOpen} handleClose={props.handleClose}>
        <Box sx={{ padding: 0, boxSizing: 'border-box', width: `${A4Size.width}${A4Size.unit}`, height: `${A4Size.height}${A4Size.unit}`, bgcolor: 'white', display: 'flex', flexDirection: 'column', color: 'black' }}>
            <Box sx={{ padding: '50px', flexGrow: '1' }}>
                  <Box sx={{position: 'relative'}}>
                    <Box sx={{display: 'flex', justifyContent: 'flex-end', mb: 4}}>
                      <img src={envSetting.logo} width={'90px'} height={'80px'} alt='logo'/>
                    </Box>

                    <Box sx={{display: 'flex', justifyContent: 'space-between', mb: 8}}>
                      <Box sx={{width: '100%'}}>
                          <Typography fontSize={'28px'} fontWeight={500}>INVOICE</Typography>
                          <Box>
                            <Typography m={0} fontFamily={'"Poppins"'}>Member Name : {data?.member?.mm_name}</Typography>
                            <Typography m={0} fontFamily={'"Poppins"'}>Member ID : {data?.member?.member_id}</Typography>
                          </Box>
                      </Box>  
                      <Box sx={{display: 'flex', gap: 2, justifyContent: "flex-end", width: '70%'}}>
                        <Box sx={{display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 2}}>
                              {
                                info.map(item => (
                                  <Box key={item.title} sx={{display: 'flex', flexDirection: 'column'}}>
                                    <Typography m={0} fontFamily={'"Poppins"'} fontWeight={600}>{item.title}</Typography>
                                    <Typography m={0} fontFamily={'"Poppins"'}>{item.value}</Typography>
                                </Box>
                                ))
                              }
                        </Box>
                        <Typography m={0} fontFamily={'"Poppins"'}>{data.shop?.address ?? 'နေရပ်လိပ်စာမရှိပါ'}</Typography>
                      </Box>
                    </Box>

                    <ProductListTable data={data?.product_list_data} />

                    <PaymentSection data={data} />
                  </Box>
            </Box>
        </Box>
    </TYPrintPreviewDialog>
  )
}

const ProductListTable = ({data}) => {
   
  return (
    <BasicTable
      isLoading={false}
      isError={false}
      errorMsg={''}
      onError={() => console.log('to handle the error')}
      columnsConfig={columns}
      rowData={createData(data)}
      noPagination
      handleOnRowClick={() => { }}
    />
  )
}


const PaymentSection = ({ data }) => {

  const actualPay = data?.total_amount - data?.discount_amount;
  const { mode } = useThemeSetting();
  return (
    <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between', minwidth: '100%' }}>
      <Box style={{ width: '70%' }}>
        <TextField
          multiline
          rows={10}
          variant="outlined"
          fullWidth
          value={data?.description}
          readOnly={true}
        />
      </Box>
      <Box style={{ width: '30%', flexDirection: 'column', display: 'flex', justifyContent: 'center', background: mode === 'dark' ? '#2c313a' : '#F7F7F8', margin: '10px', borderRadius: '5px', padding: '10px' }}>
        <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h5">Subtotal</Typography>
          <Typography variant="h5">{data?.total_amount}</Typography>
        </Box>
        <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h5">Discount</Typography>
          <Typography variant="h5">{data?.discount_amount}</Typography>
        </Box>
        <Divider />
        <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h4">Total</Typography>
          <Typography variant="h4">{actualPay}</Typography>
        </Box>
        <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6">Credit (MMK)</Typography>
          <Typography variant="h6">{data?.point_pay_amount}</Typography>
        </Box>
        <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6">Cash Down (MMK)</Typography>
          <Typography variant="h6">{data?.cash_down_amount}</Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default InvoiceDetailPrintPreview