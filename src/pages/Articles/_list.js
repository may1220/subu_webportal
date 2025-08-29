import React from "react";
import { Box } from "@mui/material";
import {
  BasicTable,
  Dropdown,
  LoadingButton,
  SearchBox,
  SessionBox,
  SessionBoxContent,
  SessionBoxHeader,
} from "../../components";

import { useArticle } from "../../features/articles";
import { useNavigate } from "react-router-dom";
import { formatVal } from "../../utils/string";
import { useMetaData, useUser } from "../../features";

const columns = [
  { id: "title_shorten", label: "Article Title", minWidth: 100 },
  { id: "categories", label: "Category", minWidth: 100 },
  { id: "created_by", label: "Created by", minWidth: 100 },
  { id: "updated_by", label: "Updated by", minWidth: 100 },
  { id: "created_at", label: "Created Date/Time" },
  { id: "updated_at", label: "Updated Date/Time" },
];

const mode = Object.freeze({
  CREATE: "create",
  EDIT: "edit",
  VIEW : "view",
})

const ArticleLists = () => {
  const {
    data,
    isError,
    isLoading,
    errorMessage,
    currentPage,
    totalRows,
    rowsPerPage,
    categoryIdFilter,
    searchTerm,
    getArticleByFilter,
    changeArticleCategoryFilter,
    changeSearchTerm,
    changeRowsPerPage,
    changeCurrentPage,
  } = useArticle();
  const { articleCategories, refreshMetaData } = useMetaData();
  const [refreshFlag, setRefreshFlag] = React.useState(false);
  const navigate = useNavigate();
  const { hasPermission } = useUser();

  const createData = (data = []) => {
    return data.map((article) => ({
        ...article,
        _id: article?._id || "-",
        title_shorten: article?.title?.substring(0, 15) + (article?.title?.length > 15 ? "..." : "") || "-",
        categories: article?.category.map(cat => cat.name).join(', ') || "-",
        created_by: article?.created_by || "-",
        updated_by: article?.updated_by || "-",
        created_at: formatVal(article?.created_at , 'date'),
        updated_at: formatVal(article?.updated_at , 'date'),
    }));
  };


  const handleCreateArticle = () => {
    if(!hasPermission("viewArticleList")) return;

    navigate(`/articles/create`, {
      state: { name: "Create Article", mode: mode.CREATE },
    });
  }
    

  const handleOnRowClick = (data) => {
    if(!hasPermission("viewArticleList")) return;

    navigate(`/articles/${data._id}`, {
      state: { name: data.title, mode: mode.EDIT },
    });
  };

  const handleOnError = () => {
    setRefreshFlag(!refreshFlag);
  };

  React.useEffect(() => {
    changeCurrentPage(0);
    refreshMetaData(["article_category", "region"]);
}, []);

  React.useEffect(() => {
    getArticleByFilter();
  }, [currentPage, rowsPerPage, searchTerm, categoryIdFilter, refreshFlag]);

  return (
    hasPermission("viewArticleList") && (
      <SessionBox>
        <SessionBoxHeader>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <SearchBox
              placeholder="Search by title"
              sx={{ width: 300 }}
              changedSearchTerm={changeSearchTerm}
            />
             <Dropdown
                placeholder="Filter By Category"
                selectedOption={(category) => changeArticleCategoryFilter(category?.id || '')}
                dataSource={articleCategories.map(cat => ({...cat, label: cat.label}))}
                sx={{minWidth: '200px'}}
            />
          </Box>

          {
            hasPermission('createArticle') &&
            <LoadingButton
            isLoading={isLoading}
            label="Create"
            onClick={handleCreateArticle}
            loadingIconSize={20}
          />
          }

        
        </SessionBoxHeader>

        <SessionBoxContent>
          {/* TABLE */}
          <BasicTable
            isError={isError}
            isLoading={isLoading}
            errorMsg={errorMessage}
            onError={() => handleOnError()}
            columnsConfig={columns}
            rowData={createData(data)}
            rowsPerPage={rowsPerPage}
            page={currentPage}
            totalRow={totalRows}
            handleChangePage={changeCurrentPage}
            handleChangeRowsPerPage={changeRowsPerPage}
            handleOnRowClick={handleOnRowClick}
          />
        </SessionBoxContent>
      </SessionBox>
    )
  );
};

export default ArticleLists;
