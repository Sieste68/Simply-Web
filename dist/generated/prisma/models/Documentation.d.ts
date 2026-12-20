import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type DocumentationModel = runtime.Types.Result.DefaultSelection<Prisma.$DocumentationPayload>;
export type AggregateDocumentation = {
    _count: DocumentationCountAggregateOutputType | null;
    _min: DocumentationMinAggregateOutputType | null;
    _max: DocumentationMaxAggregateOutputType | null;
};
export type DocumentationMinAggregateOutputType = {
    PK_UUID: string | null;
    Nature: string | null;
    Note: string | null;
    DateAjout: Date | null;
};
export type DocumentationMaxAggregateOutputType = {
    PK_UUID: string | null;
    Nature: string | null;
    Note: string | null;
    DateAjout: Date | null;
};
export type DocumentationCountAggregateOutputType = {
    PK_UUID: number;
    Nature: number;
    Note: number;
    DateAjout: number;
    _all: number;
};
export type DocumentationMinAggregateInputType = {
    PK_UUID?: true;
    Nature?: true;
    Note?: true;
    DateAjout?: true;
};
export type DocumentationMaxAggregateInputType = {
    PK_UUID?: true;
    Nature?: true;
    Note?: true;
    DateAjout?: true;
};
export type DocumentationCountAggregateInputType = {
    PK_UUID?: true;
    Nature?: true;
    Note?: true;
    DateAjout?: true;
    _all?: true;
};
export type DocumentationAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DocumentationWhereInput;
    orderBy?: Prisma.DocumentationOrderByWithRelationInput | Prisma.DocumentationOrderByWithRelationInput[];
    cursor?: Prisma.DocumentationWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | DocumentationCountAggregateInputType;
    _min?: DocumentationMinAggregateInputType;
    _max?: DocumentationMaxAggregateInputType;
};
export type GetDocumentationAggregateType<T extends DocumentationAggregateArgs> = {
    [P in keyof T & keyof AggregateDocumentation]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateDocumentation[P]> : Prisma.GetScalarType<T[P], AggregateDocumentation[P]>;
};
export type DocumentationGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DocumentationWhereInput;
    orderBy?: Prisma.DocumentationOrderByWithAggregationInput | Prisma.DocumentationOrderByWithAggregationInput[];
    by: Prisma.DocumentationScalarFieldEnum[] | Prisma.DocumentationScalarFieldEnum;
    having?: Prisma.DocumentationScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: DocumentationCountAggregateInputType | true;
    _min?: DocumentationMinAggregateInputType;
    _max?: DocumentationMaxAggregateInputType;
};
export type DocumentationGroupByOutputType = {
    PK_UUID: string;
    Nature: string;
    Note: string | null;
    DateAjout: Date | null;
    _count: DocumentationCountAggregateOutputType | null;
    _min: DocumentationMinAggregateOutputType | null;
    _max: DocumentationMaxAggregateOutputType | null;
};
export type GetDocumentationGroupByPayload<T extends DocumentationGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<DocumentationGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof DocumentationGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], DocumentationGroupByOutputType[P]> : Prisma.GetScalarType<T[P], DocumentationGroupByOutputType[P]>;
}>>;
export type DocumentationWhereInput = {
    AND?: Prisma.DocumentationWhereInput | Prisma.DocumentationWhereInput[];
    OR?: Prisma.DocumentationWhereInput[];
    NOT?: Prisma.DocumentationWhereInput | Prisma.DocumentationWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Documentation"> | string;
    Nature?: Prisma.StringFilter<"Documentation"> | string;
    Note?: Prisma.StringNullableFilter<"Documentation"> | string | null;
    DateAjout?: Prisma.DateTimeNullableFilter<"Documentation"> | Date | string | null;
    allDocuments?: Prisma.DocumentsListRelationFilter;
};
export type DocumentationOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Note?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateAjout?: Prisma.SortOrderInput | Prisma.SortOrder;
    allDocuments?: Prisma.DocumentsOrderByRelationAggregateInput;
};
export type DocumentationWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.DocumentationWhereInput | Prisma.DocumentationWhereInput[];
    OR?: Prisma.DocumentationWhereInput[];
    NOT?: Prisma.DocumentationWhereInput | Prisma.DocumentationWhereInput[];
    Nature?: Prisma.StringFilter<"Documentation"> | string;
    Note?: Prisma.StringNullableFilter<"Documentation"> | string | null;
    DateAjout?: Prisma.DateTimeNullableFilter<"Documentation"> | Date | string | null;
    allDocuments?: Prisma.DocumentsListRelationFilter;
}, "PK_UUID">;
export type DocumentationOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Note?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateAjout?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.DocumentationCountOrderByAggregateInput;
    _max?: Prisma.DocumentationMaxOrderByAggregateInput;
    _min?: Prisma.DocumentationMinOrderByAggregateInput;
};
export type DocumentationScalarWhereWithAggregatesInput = {
    AND?: Prisma.DocumentationScalarWhereWithAggregatesInput | Prisma.DocumentationScalarWhereWithAggregatesInput[];
    OR?: Prisma.DocumentationScalarWhereWithAggregatesInput[];
    NOT?: Prisma.DocumentationScalarWhereWithAggregatesInput | Prisma.DocumentationScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Documentation"> | string;
    Nature?: Prisma.StringWithAggregatesFilter<"Documentation"> | string;
    Note?: Prisma.StringNullableWithAggregatesFilter<"Documentation"> | string | null;
    DateAjout?: Prisma.DateTimeNullableWithAggregatesFilter<"Documentation"> | Date | string | null;
};
export type DocumentationCreateInput = {
    PK_UUID: string;
    Nature?: string;
    Note?: string | null;
    DateAjout?: Date | string | null;
    allDocuments?: Prisma.DocumentsCreateNestedManyWithoutOneDocumentationInput;
};
export type DocumentationUncheckedCreateInput = {
    PK_UUID: string;
    Nature?: string;
    Note?: string | null;
    DateAjout?: Date | string | null;
    allDocuments?: Prisma.DocumentsUncheckedCreateNestedManyWithoutOneDocumentationInput;
};
export type DocumentationUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateAjout?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    allDocuments?: Prisma.DocumentsUpdateManyWithoutOneDocumentationNestedInput;
};
export type DocumentationUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateAjout?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    allDocuments?: Prisma.DocumentsUncheckedUpdateManyWithoutOneDocumentationNestedInput;
};
export type DocumentationCreateManyInput = {
    PK_UUID: string;
    Nature?: string;
    Note?: string | null;
    DateAjout?: Date | string | null;
};
export type DocumentationUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateAjout?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type DocumentationUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateAjout?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type DocumentationCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Note?: Prisma.SortOrder;
    DateAjout?: Prisma.SortOrder;
};
export type DocumentationMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Note?: Prisma.SortOrder;
    DateAjout?: Prisma.SortOrder;
};
export type DocumentationMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Note?: Prisma.SortOrder;
    DateAjout?: Prisma.SortOrder;
};
export type DocumentationNullableScalarRelationFilter = {
    is?: Prisma.DocumentationWhereInput | null;
    isNot?: Prisma.DocumentationWhereInput | null;
};
export type DocumentationCreateNestedOneWithoutAllDocumentsInput = {
    create?: Prisma.XOR<Prisma.DocumentationCreateWithoutAllDocumentsInput, Prisma.DocumentationUncheckedCreateWithoutAllDocumentsInput>;
    connectOrCreate?: Prisma.DocumentationCreateOrConnectWithoutAllDocumentsInput;
    connect?: Prisma.DocumentationWhereUniqueInput;
};
export type DocumentationUpdateOneWithoutAllDocumentsNestedInput = {
    create?: Prisma.XOR<Prisma.DocumentationCreateWithoutAllDocumentsInput, Prisma.DocumentationUncheckedCreateWithoutAllDocumentsInput>;
    connectOrCreate?: Prisma.DocumentationCreateOrConnectWithoutAllDocumentsInput;
    upsert?: Prisma.DocumentationUpsertWithoutAllDocumentsInput;
    disconnect?: Prisma.DocumentationWhereInput | boolean;
    delete?: Prisma.DocumentationWhereInput | boolean;
    connect?: Prisma.DocumentationWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.DocumentationUpdateToOneWithWhereWithoutAllDocumentsInput, Prisma.DocumentationUpdateWithoutAllDocumentsInput>, Prisma.DocumentationUncheckedUpdateWithoutAllDocumentsInput>;
};
export type DocumentationCreateWithoutAllDocumentsInput = {
    PK_UUID: string;
    Nature?: string;
    Note?: string | null;
    DateAjout?: Date | string | null;
};
export type DocumentationUncheckedCreateWithoutAllDocumentsInput = {
    PK_UUID: string;
    Nature?: string;
    Note?: string | null;
    DateAjout?: Date | string | null;
};
export type DocumentationCreateOrConnectWithoutAllDocumentsInput = {
    where: Prisma.DocumentationWhereUniqueInput;
    create: Prisma.XOR<Prisma.DocumentationCreateWithoutAllDocumentsInput, Prisma.DocumentationUncheckedCreateWithoutAllDocumentsInput>;
};
export type DocumentationUpsertWithoutAllDocumentsInput = {
    update: Prisma.XOR<Prisma.DocumentationUpdateWithoutAllDocumentsInput, Prisma.DocumentationUncheckedUpdateWithoutAllDocumentsInput>;
    create: Prisma.XOR<Prisma.DocumentationCreateWithoutAllDocumentsInput, Prisma.DocumentationUncheckedCreateWithoutAllDocumentsInput>;
    where?: Prisma.DocumentationWhereInput;
};
export type DocumentationUpdateToOneWithWhereWithoutAllDocumentsInput = {
    where?: Prisma.DocumentationWhereInput;
    data: Prisma.XOR<Prisma.DocumentationUpdateWithoutAllDocumentsInput, Prisma.DocumentationUncheckedUpdateWithoutAllDocumentsInput>;
};
export type DocumentationUpdateWithoutAllDocumentsInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateAjout?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type DocumentationUncheckedUpdateWithoutAllDocumentsInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateAjout?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type DocumentationCountOutputType = {
    allDocuments: number;
};
export type DocumentationCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allDocuments?: boolean | DocumentationCountOutputTypeCountAllDocumentsArgs;
};
export type DocumentationCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationCountOutputTypeSelect<ExtArgs> | null;
};
export type DocumentationCountOutputTypeCountAllDocumentsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DocumentsWhereInput;
};
export type DocumentationSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nature?: boolean;
    Note?: boolean;
    DateAjout?: boolean;
    allDocuments?: boolean | Prisma.Documentation$allDocumentsArgs<ExtArgs>;
    _count?: boolean | Prisma.DocumentationCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["documentation"]>;
export type DocumentationSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nature?: boolean;
    Note?: boolean;
    DateAjout?: boolean;
}, ExtArgs["result"]["documentation"]>;
export type DocumentationSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nature?: boolean;
    Note?: boolean;
    DateAjout?: boolean;
}, ExtArgs["result"]["documentation"]>;
export type DocumentationSelectScalar = {
    PK_UUID?: boolean;
    Nature?: boolean;
    Note?: boolean;
    DateAjout?: boolean;
};
export type DocumentationOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "Nature" | "Note" | "DateAjout", ExtArgs["result"]["documentation"]>;
export type DocumentationInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allDocuments?: boolean | Prisma.Documentation$allDocumentsArgs<ExtArgs>;
    _count?: boolean | Prisma.DocumentationCountOutputTypeDefaultArgs<ExtArgs>;
};
export type DocumentationIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type DocumentationIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $DocumentationPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Documentation";
    objects: {
        allDocuments: Prisma.$DocumentsPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        Nature: string;
        Note: string | null;
        DateAjout: Date | null;
    }, ExtArgs["result"]["documentation"]>;
    composites: {};
};
export type DocumentationGetPayload<S extends boolean | null | undefined | DocumentationDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$DocumentationPayload, S>;
export type DocumentationCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<DocumentationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: DocumentationCountAggregateInputType | true;
};
export interface DocumentationDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Documentation'];
        meta: {
            name: 'Documentation';
        };
    };
    findUnique<T extends DocumentationFindUniqueArgs>(args: Prisma.SelectSubset<T, DocumentationFindUniqueArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends DocumentationFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, DocumentationFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends DocumentationFindFirstArgs>(args?: Prisma.SelectSubset<T, DocumentationFindFirstArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends DocumentationFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, DocumentationFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends DocumentationFindManyArgs>(args?: Prisma.SelectSubset<T, DocumentationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends DocumentationCreateArgs>(args: Prisma.SelectSubset<T, DocumentationCreateArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends DocumentationCreateManyArgs>(args?: Prisma.SelectSubset<T, DocumentationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends DocumentationCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, DocumentationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends DocumentationDeleteArgs>(args: Prisma.SelectSubset<T, DocumentationDeleteArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends DocumentationUpdateArgs>(args: Prisma.SelectSubset<T, DocumentationUpdateArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends DocumentationDeleteManyArgs>(args?: Prisma.SelectSubset<T, DocumentationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends DocumentationUpdateManyArgs>(args: Prisma.SelectSubset<T, DocumentationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends DocumentationUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, DocumentationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends DocumentationUpsertArgs>(args: Prisma.SelectSubset<T, DocumentationUpsertArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends DocumentationCountArgs>(args?: Prisma.Subset<T, DocumentationCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], DocumentationCountAggregateOutputType> : number>;
    aggregate<T extends DocumentationAggregateArgs>(args: Prisma.Subset<T, DocumentationAggregateArgs>): Prisma.PrismaPromise<GetDocumentationAggregateType<T>>;
    groupBy<T extends DocumentationGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: DocumentationGroupByArgs['orderBy'];
    } : {
        orderBy?: DocumentationGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, DocumentationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDocumentationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: DocumentationFieldRefs;
}
export interface Prisma__DocumentationClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    allDocuments<T extends Prisma.Documentation$allDocumentsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Documentation$allDocumentsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface DocumentationFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Documentation", 'String'>;
    readonly Nature: Prisma.FieldRef<"Documentation", 'String'>;
    readonly Note: Prisma.FieldRef<"Documentation", 'String'>;
    readonly DateAjout: Prisma.FieldRef<"Documentation", 'DateTime'>;
}
export type DocumentationFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where: Prisma.DocumentationWhereUniqueInput;
};
export type DocumentationFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where: Prisma.DocumentationWhereUniqueInput;
};
export type DocumentationFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where?: Prisma.DocumentationWhereInput;
    orderBy?: Prisma.DocumentationOrderByWithRelationInput | Prisma.DocumentationOrderByWithRelationInput[];
    cursor?: Prisma.DocumentationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DocumentationScalarFieldEnum | Prisma.DocumentationScalarFieldEnum[];
};
export type DocumentationFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where?: Prisma.DocumentationWhereInput;
    orderBy?: Prisma.DocumentationOrderByWithRelationInput | Prisma.DocumentationOrderByWithRelationInput[];
    cursor?: Prisma.DocumentationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DocumentationScalarFieldEnum | Prisma.DocumentationScalarFieldEnum[];
};
export type DocumentationFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where?: Prisma.DocumentationWhereInput;
    orderBy?: Prisma.DocumentationOrderByWithRelationInput | Prisma.DocumentationOrderByWithRelationInput[];
    cursor?: Prisma.DocumentationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DocumentationScalarFieldEnum | Prisma.DocumentationScalarFieldEnum[];
};
export type DocumentationCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DocumentationCreateInput, Prisma.DocumentationUncheckedCreateInput>;
};
export type DocumentationCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.DocumentationCreateManyInput | Prisma.DocumentationCreateManyInput[];
    skipDuplicates?: boolean;
};
export type DocumentationCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    data: Prisma.DocumentationCreateManyInput | Prisma.DocumentationCreateManyInput[];
    skipDuplicates?: boolean;
};
export type DocumentationUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DocumentationUpdateInput, Prisma.DocumentationUncheckedUpdateInput>;
    where: Prisma.DocumentationWhereUniqueInput;
};
export type DocumentationUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.DocumentationUpdateManyMutationInput, Prisma.DocumentationUncheckedUpdateManyInput>;
    where?: Prisma.DocumentationWhereInput;
    limit?: number;
};
export type DocumentationUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DocumentationUpdateManyMutationInput, Prisma.DocumentationUncheckedUpdateManyInput>;
    where?: Prisma.DocumentationWhereInput;
    limit?: number;
};
export type DocumentationUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where: Prisma.DocumentationWhereUniqueInput;
    create: Prisma.XOR<Prisma.DocumentationCreateInput, Prisma.DocumentationUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.DocumentationUpdateInput, Prisma.DocumentationUncheckedUpdateInput>;
};
export type DocumentationDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where: Prisma.DocumentationWhereUniqueInput;
};
export type DocumentationDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DocumentationWhereInput;
    limit?: number;
};
export type Documentation$allDocumentsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where?: Prisma.DocumentsWhereInput;
    orderBy?: Prisma.DocumentsOrderByWithRelationInput | Prisma.DocumentsOrderByWithRelationInput[];
    cursor?: Prisma.DocumentsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DocumentsScalarFieldEnum | Prisma.DocumentsScalarFieldEnum[];
};
export type DocumentationDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
};
