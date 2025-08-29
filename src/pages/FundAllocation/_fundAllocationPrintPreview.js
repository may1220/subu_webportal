import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import TYPrintPreviewDialog, {
  TYPrintPage,
  TYPrintTitle,
} from "../../components/Dailog/TYPrintPreview";
import { formatVal } from "../../utils/string";


/**
 * ## Deposit print preview
 * @param {Boolean} isOpen
 * @param {Object} deposit
 * @param {Function} handleClose
 */
const FundAllocationPrintPreview = (props) => {
  const data = props.data;
  const fund_allocated_total_amount = formatVal(data?.fund_allocated_total_amount, 'number')

  const grid = [
        ['ရန်ပုံငွေခွဲဝေသည့်ရက်', data?.allocated_date ?? ''],
        ['ရုံးခွဲ', data?.branch ?? ''],
        ['စုစုပေါင်းငွေပမာဏ',  fund_allocated_total_amount ?? ''],
        ['ပြုလုပ်သူ', data?.created_by ?? ''],
  ];

  return (
    <TYPrintPreviewDialog
      open={props.isOpen}
      isOpen={props.isOpen}
      handleClose={props.handleClose}
    >
      <TYPrintPage>
        <Box sx={{ position: "relative" }}>
                <TYPrintTitle title="ရန်ပုံငွေခွဲဝေခြင်း"/>
                <GridView dataSource={grid}/>
        </Box>
      </TYPrintPage>
    </TYPrintPreviewDialog>
  );
};

const GridView = ({dataSource}) => {
    return (
        <Box sx={{display: 'grid', mt: '3cm', gridTemplateColumns: 'repeat(4, 1fr)', justifyContent: 'center'}}>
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


export default FundAllocationPrintPreview;
