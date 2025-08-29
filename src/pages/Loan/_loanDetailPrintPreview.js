import { Box } from "@mui/system";
import React from "react";
import TYPrintPreviewDialog, { TYPrintPage, TYPrintTitle } from "../../components/Dailog/TYPrintPreview";
import { Typography } from "@mui/material";
import dayjs from "dayjs";

/**
 * ## Deposit print preview
 * @param {Boolean} isOpen
 * @param {Object} deposit
 * @param {Function} handleClose
 */
const LoanDetailPrintPreview = (props) => {
  const data = props.data;
  const upperGrid = [
    ['ရွာအမည် (မြန်မာ)', data?.committee?.mm_committee_name ?? ''],
    ['ချေးငွေစာချုပ်အမှတ်', data?.ref_id ?? ''],
    ['ရက်စွဲ', dayjs(data?.created_at)?.format('YYYY/MM/DD') ?? '']
];

const middleGrid = [
    ['ရွာအမည် (အင်္ဂလိပ်)', data?.committee?.mm_committee_name ?? ''],
    ['ဖုန်းနံပါတ်', data?.committee?.username ?? ''],
    ['လိပ်စာ', data?.committee?.township?.mm_name + " ," +  data?.committee?.region?.mm_name ?? ''],
];

const lowerGrid = [
    ['အဖွဲ့ဝင်အရေအတွက်', (data?.total_members) + "ယောက်" ?? ''],
    ['ချေးငွေပမာဏ', (data?.lent_credit_point) + "ကျပ်" ?? ''],
    ['ငွေကောက်ခံမည့်ရက်', dayjs(data?.cash_collection_date)?.format('YYYY/MM/DD') ?? ''],
];


  return (
    <TYPrintPreviewDialog
      open={props.isOpen}
      isOpen={props.isOpen}
      handleClose={props.handleClose}
    >
      <TYPrintPage>
        <Box sx={{position: 'relative', height: '100%'}}>
                    <TYPrintTitle title="ချေးငွေစာချုပ်"/>
                    <GridView dataSource={upperGrid}/>
                    <div style={{height: '2px', marginBottom: '2.5cm'}}/>
                    <GridView dataSource={middleGrid}/>
                    <div style={{height: '2px', marginBottom: '2.5cm'}}/>
                    <GridView dataSource={lowerGrid}/>
        </Box>
      </TYPrintPage>
    </TYPrintPreviewDialog>
  );
};

const GridView = ({dataSource}) => {
    return (
        <Box sx={{display: 'grid', rowGap: '20px', gridTemplateColumns: 'repeat(3, 1fr)', justifyContent: 'center'}}>
            {
                dataSource.map(data => {
                    return (
                        <Box key={data[0]}>
                            <Typography variant="caption" sx={{m: 0}}>{data[0]}</Typography>
                            <Typography sx={{m: 0, fontSize: 12}}>{data[1]}</Typography>
                        </Box>
                    )
                })
            }
        </Box>
    )
}

export default LoanDetailPrintPreview;
